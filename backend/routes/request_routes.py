from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from datetime import datetime
from firebase_admin import firestore
import uuid

from auth import get_current_user
from models import User, LeaveRequest, RequestCreate, ApprovalLog
from config import db
from workflow import get_approval_flow

router = APIRouter()

@router.post("/", response_model=LeaveRequest)
async def create_request(request_data: RequestCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != 'student':
        raise HTTPException(status_code=403, detail="Only students can submit requests")
    
    # Calculate ID and flow
    req_id = str(uuid.uuid4())
    flow = get_approval_flow(request_data.request_type, request_data.leave_sub_type, request_data.total_days)
    
    created_at = datetime.utcnow()
    
    new_request = LeaveRequest(
        request_id=req_id,
        student_id=current_user.uid,
        student_name=current_user.name,
        department=current_user.department,
        className=current_user.className,
        year=current_user.year,
        **request_data.dict(),
        approval_flow=flow,
        current_step=0,
        current_level=flow[0],
        status='Pending',
        created_at=created_at,
        logs=[]
    )
    
    # Save to Firestore
    req_dict = new_request.dict()
    req_dict['created_at'] = created_at  # Store as datetime, Firestore will convert
    
    db.collection('requests').document(req_id).set(req_dict)
    
    return new_request

@router.get("/", response_model=List[LeaveRequest])
async def get_requests(current_user: User = Depends(get_current_user)):
    query = db.collection('requests')
    
    # Access Control Rules - Apply Firestore filters
    if current_user.role == 'student':
        query = query.where('student_id', '==', current_user.uid)
        
    elif current_user.role == 'advisor':
        if not current_user.className:
            raise HTTPException(status_code=400, detail="Advisor has no class assigned")
        # Firestore supports compound queries
        query = query.where('className', '==', current_user.className)\
                     .where('department', '==', current_user.department)
        
    elif current_user.role == 'hod':
        if not current_user.department:
            raise HTTPException(status_code=400, detail="HOD has no department assigned")
        query = query.where('department', '==', current_user.department)
        
    elif current_user.role == 'principal':
        pass  # No filter, sees all
    
    # Sort by created_at descending (newest first)
    query = query.order_by('created_at', direction=firestore.Query.DESCENDING)
    
    # Execute query
    docs = query.stream()
    requests_list = []
    
    for doc in docs:
        data = doc.to_dict()
        data['request_id'] = doc.id
        requests_list.append(LeaveRequest(**data))
    
    return requests_list

@router.get("/pending/advisor", response_model=List[LeaveRequest])
async def get_advisor_pending_requests(current_user: User = Depends(get_current_user)):
    """
    Fetch pending requests for the Class Advisor.
    Filters:
    - User Role must be 'advisor'
    - Request className == Advisor's className
    - Request department == Advisor's department
    - current_level == 'Advisor'
    - status == 'Pending'
    """
    if current_user.role != 'advisor':
        raise HTTPException(status_code=403, detail="Access denied. Advisor role required.")
        
    if not current_user.className or not current_user.department:
        raise HTTPException(status_code=400, detail="Advisor profile incomplete (missing class/dept)")

    # Fetch pending requests for this advisor's class
    # Note: Firestore might require composite query index for multiple where clauses + sort
    # To avoid this requirement (and manual index creation), we'll filter by equality in Firestore
    # and sort by created_at in Python (dataset size is small for pending requests)
    docs = db.collection('requests')\
        .where('className', '==', current_user.className)\
        .where('department', '==', current_user.department)\
        .where('current_level', '==', 'Advisor')\
        .where('status', '==', 'Pending')\
        .stream()

    requests_list = []
    for doc in docs:
        data = doc.to_dict()
        data['request_id'] = doc.id
        requests_list.append(LeaveRequest(**data))
        
    # Sort in memory: newest first
    requests_list.sort(key=lambda x: x.created_at, reverse=True)
        
    return requests_list

@router.put("/{request_id}/approve")
async def approve_request(request_id: str, decision: str, remarks: str = "", current_user: User = Depends(get_current_user)):
    if decision not in ['Approved', 'Rejected']:
        raise HTTPException(status_code=400, detail="Invalid decision")

    # Fetch request from Firestore
    req_ref = db.collection('requests').document(request_id)
    req_doc = req_ref.get()
    
    if not req_doc.exists:
        raise HTTPException(status_code=404, detail="Request not found")
    
    req_data = req_doc.to_dict()
    req_data['request_id'] = request_id
    request = LeaveRequest(**req_data)
    
    if request.status != 'Pending':
        raise HTTPException(status_code=400, detail="Request is already finalized")
        
    expected_role = request.current_level
    
    role_map = {
        'advisor': 'Advisor',
        'hod': 'HOD',
        'principal': 'Principal'
    }
    
    user_level_name = role_map.get(current_user.role)
    
    if user_level_name != expected_role:
        raise HTTPException(status_code=403, detail=f"Not authorized. Waiting for {expected_role}")
        
    # Extra check: Advisor must belong to class, HOD to dept
    if current_user.role == 'advisor':
        if request.className != current_user.className or request.department != current_user.department:
            raise HTTPException(status_code=403, detail="Cannot approve for other class")
    elif current_user.role == 'hod':
        if request.department != current_user.department:
            raise HTTPException(status_code=403, detail="Cannot approve for other department")
            
    # --- Logic for Moving Workflow ---
    new_status = request.status
    new_step = request.current_step
    new_level = request.current_level
    
    if decision == 'Rejected':
        new_status = 'Rejected'
    else:
        # Approved
        # Check if next step exists
        if new_step + 1 >= len(request.approval_flow):
            new_status = 'Approved'
        else:
            new_step += 1
            new_level = request.approval_flow[new_step]
    
    # Create Log Entry
    new_log = ApprovalLog(
        approved_by=current_user.uid,
        role=user_level_name,
        decision=decision,
        timestamp=datetime.utcnow(),
        remarks=remarks
    )
    
    log_dict = new_log.dict()
    log_dict['timestamp'] = new_log.timestamp 
    
    update_data = {
        'status': new_status,
        'current_step': new_step,
        'current_level': new_level,
        'logs': firestore.ArrayUnion([log_dict])
    }
    
    req_ref.update(update_data)
    
    return {"message": f"Request {decision}", "new_status": new_status, "next_level": new_level}

    # Logic
    new_status = request.status
    new_step = request.current_step
    new_level = request.current_level
    
    if decision == 'Rejected':
        new_status = 'Rejected'
    else:
        if new_step + 1 >= len(request.approval_flow):
            new_status = 'Approved'
        else:
            new_step += 1
            new_level = request.approval_flow[new_step]
            
    # Create approval log
    new_log = ApprovalLog(
        approved_by=current_user.uid,
        role=user_level_name,
        decision=decision,
        timestamp=datetime.utcnow(),
        remarks=remarks
    )
    
    log_dict = new_log.dict()
    log_dict['timestamp'] = new_log.timestamp  # Firestore will handle datetime
    
    # Update Firestore document
    update_data = {
        'status': new_status,
        'current_step': new_step,
        'current_level': new_level,
        'logs': firestore.ArrayUnion([log_dict])
    }
    
    req_ref.update(update_data)
    
    return {"message": f"Request {decision}", "new_status": new_status, "next_level": new_level}
