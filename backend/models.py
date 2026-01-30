from pydantic import BaseModel
from typing import List, Optional, Literal
from datetime import datetime

class User(BaseModel):
    uid: str
    name: str
    email: str
    role: Literal['student', 'advisor', 'hod', 'principal']
    department: Optional[str] = None
    className: Optional[str] = None # 'class' is a reserved keyword
    year: Optional[int] = None

class ApprovalLog(BaseModel):
    approved_by: str
    role: str
    decision: Literal['Pending', 'Approved', 'Rejected']
    timestamp: datetime
    remarks: Optional[str] = None

class LeaveRequest(BaseModel):
    request_id: Optional[str] = None
    student_id: str
    student_name: str
    department: str
    className: str
    year: int
    request_type: Literal['Leave', 'OD']
    leave_sub_type: Literal['Normal', 'Medical', 'Emergency', 'CollegeEvent']
    start_date: str
    end_date: str
    total_days: int
    reason: str
    approval_flow: List[str] # List of roles: ['Advisor', 'HOD', 'Principal']
    current_step: int # Index in approval_flow
    current_level: str # Role currently pending approval
    status: Literal['Pending', 'Approved', 'Rejected']
    created_at: datetime
    logs: List[ApprovalLog] = []

class RequestCreate(BaseModel):
    request_type: Literal['Leave', 'OD']
    leave_sub_type: Literal['Normal', 'Medical', 'Emergency', 'CollegeEvent']
    start_date: str
    end_date: str
    total_days: int
    reason: str
