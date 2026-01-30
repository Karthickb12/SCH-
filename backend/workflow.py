from models import LeaveRequest
from typing import List

def get_approval_flow(request_type: str, leave_sub_type: str, total_days: int) -> List[str]:
    """
    Returns the list of roles required for approval based on rules.
    """
    flow = []
    
    # Emergency Leave -> Advisor Only
    if request_type == 'Leave' and leave_sub_type == 'Emergency':
        return ['Advisor']
    
    # College Event (OD) -> Advisor -> HOD
    if request_type == 'OD':
        return ['Advisor', 'HOD']
    
    # Medical Leave -> Advisor -> HOD -> Principal
    if request_type == 'Leave' and leave_sub_type == 'Medical':
        return ['Advisor', 'HOD', 'Principal']
        
    # Normal Leave Rules
    if request_type == 'Leave' and leave_sub_type == 'Normal':
        if total_days <= 2:
            return ['Advisor']
        elif total_days <= 5:
            return ['Advisor', 'HOD']
        else:
            return ['Advisor', 'HOD', 'Principal']
            
    # Default fallback (should ensure all cases cover)
    return ['Advisor']
