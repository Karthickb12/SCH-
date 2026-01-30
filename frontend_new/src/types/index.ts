export interface Request {
    request_id: string;
    student_id: string;
    student_name: string;
    department: string;
    className: string;
    year: number;
    request_type: 'Leave' | 'OD';
    leave_sub_type: 'Normal' | 'Medical' | 'Emergency' | 'CollegeEvent';
    start_date: string;
    end_date: string;
    total_days: number;
    reason: string;
    approval_flow: string[];
    current_step: number;
    current_level: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    created_at: string;
    logs: ApprovalLog[];
}

export interface ApprovalLog {
    approved_by: string;
    role: string;
    decision: string;
    timestamp: string;
    remarks: string;
}

export interface UserProfile {
    uid: string;
    name: string;
    role: 'student' | 'advisor' | 'hod' | 'principal';
    department?: string;
    className?: string;
    year?: number;
}
