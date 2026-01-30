import React, { useState } from 'react';
import type { UserProfile, Request } from '../types';
import { FileText, Check, X, Clock, AlertCircle } from 'lucide-react';

interface Props {
    profile: UserProfile;
    token: string;
}

export default function AdvisorDashboard({ profile, token }: Props) {
    // Mock data for UI demonstration (will be replaced with API calls later)
    const [requests] = useState<Request[]>([
        {
            request_id: '1',
            student_id: 'student1',
            student_name: 'Alice Johnson',
            department: profile.department || 'Computer Science',
            className: profile.className || 'CS-3A',
            year: 3,
            request_type: 'Leave',
            leave_sub_type: 'Normal',
            start_date: '2026-02-05',
            end_date: '2026-02-07',
            total_days: 3,
            reason: 'Attending family wedding ceremony in hometown. Need to travel and participate in family event.',
            approval_flow: ['Advisor', 'HOD'],
            current_step: 0,
            current_level: 'Advisor',
            status: 'Pending',
            created_at: new Date('2026-01-29T10:00:00'),
            logs: []
        },
        {
            request_id: '2',
            student_id: 'student2',
            student_name: 'Bob Smith',
            department: profile.department || 'Computer Science',
            className: profile.className || 'CS-3A',
            year: 3,
            request_type: 'OD',
            leave_sub_type: 'CollegeEvent',
            start_date: '2026-02-01',
            end_date: '2026-02-01',
            total_days: 1,
            reason: 'Participating in Inter-college hackathon at XYZ College. Representing our institution.',
            approval_flow: ['Advisor', 'HOD'],
            current_step: 0,
            current_level: 'Advisor',
            status: 'Pending',
            created_at: new Date('2026-01-30T08:30:00'),
            logs: []
        },
        {
            request_id: '3',
            student_id: 'student3',
            student_name: 'Charlie Davis',
            department: profile.department || 'Computer Science',
            className: profile.className || 'CS-3A',
            year: 3,
            request_type: 'Leave',
            leave_sub_type: 'Medical',
            start_date: '2026-01-31',
            end_date: '2026-02-02',
            total_days: 3,
            reason: 'Scheduled surgery at City Hospital. Medical certificate will be provided upon return.',
            approval_flow: ['Advisor', 'HOD', 'Principal'],
            current_step: 0,
            current_level: 'Advisor',
            status: 'Pending',
            created_at: new Date('2026-01-28T14:20:00'),
            logs: []
        }
    ]);

    const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [remarks, setRemarks] = useState('');

    const handleViewDetails = (request: Request) => {
        setSelectedRequest(request);
        setShowDetailsModal(true);
    };

    const handleApprove = (request: Request) => {
        setSelectedRequest(request);
        setShowApproveModal(true);
    };

    const handleReject = (request: Request) => {
        setSelectedRequest(request);
        setShowRejectModal(true);
    };

    const confirmApprove = () => {
        // TODO: API call will be added later
        console.log('Approving request:', selectedRequest?.request_id, 'with remarks:', remarks);
        alert(`✅ Request approved! (UI only - backend integration pending)`);
        setShowApproveModal(false);
        setRemarks('');
    };

    const confirmReject = () => {
        // TODO: API call will be added later
        console.log('Rejecting request:', selectedRequest?.request_id, 'with remarks:', remarks);
        alert(`❌ Request rejected! (UI only - backend integration pending)`);
        setShowRejectModal(false);
        setRemarks('');
    };

    const getTypeColor = (type: string) => {
        return type === 'Leave' ? 'text-blue-600 bg-blue-50' : 'text-purple-600 bg-purple-50';
    };

    const getSubTypeColor = (subType: string) => {
        switch (subType) {
            case 'Medical': return 'text-red-600 bg-red-50';
            case 'Emergency': return 'text-orange-600 bg-orange-50';
            case 'CollegeEvent': return 'text-green-600 bg-green-50';
            default: return 'text-slate-600 bg-slate-50';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Pending Approvals</h2>
                    <p className="text-sm text-slate-600 mt-1">
                        Class: <span className="font-semibold">{profile.className || 'N/A'}</span> •
                        Department: <span className="font-semibold">{profile.department || 'N/A'}</span>
                    </p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-lg">
                    <Clock className="text-indigo-600" size={20} />
                    <span className="text-sm font-medium text-indigo-900">
                        {requests.filter(r => r.current_level === 'Advisor' && r.status === 'Pending').length} Pending
                    </span>
                </div>
            </div>

            {/* Requests Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-600">Request ID</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Student Name</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Class</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Request Type</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Total Days</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Status</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {requests.filter(r => r.current_level === 'Advisor' && r.status === 'Pending').map(req => (
                            <tr key={req.request_id} className="hover:bg-slate-50 transition">
                                <td className="px-6 py-4">
                                    <span className="font-mono text-sm text-slate-600">#{req.request_id}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="font-medium text-slate-900">{req.student_name}</div>
                                    <div className="text-xs text-slate-500">Year {req.year}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-slate-700">{req.className}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="space-y-1">
                                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${getTypeColor(req.request_type)}`}>
                                            {req.request_type}
                                        </span>
                                        <div>
                                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getSubTypeColor(req.leave_sub_type)}`}>
                                                {req.leave_sub_type}
                                            </span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="font-semibold text-slate-700">{req.total_days}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                                        {req.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <button
                                        onClick={() => handleViewDetails(req)}
                                        className="px-4 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition font-medium text-sm flex items-center gap-2"
                                        title="View Details"
                                    >
                                        <FileText size={16} />
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {requests.filter(r => r.current_level === 'Advisor' && r.status === 'Pending').length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-6 py-12 text-center">
                                    <div className="flex flex-col items-center gap-2 text-slate-400">
                                        <Clock size={48} />
                                        <p className="text-sm">No pending requests</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Request Details Modal */}
            {showDetailsModal && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-slate-800">Request Details</h3>
                            <button
                                onClick={() => setShowDetailsModal(false)}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Student Info */}
                            <div className="bg-slate-50 rounded-lg p-4">
                                <h4 className="text-sm font-semibold text-slate-700 mb-3">Student Information</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-slate-500">Name</p>
                                        <p className="font-medium text-slate-900">{selectedRequest.student_name}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Class</p>
                                        <p className="font-medium text-slate-900">{selectedRequest.className}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Department</p>
                                        <p className="font-medium text-slate-900">{selectedRequest.department}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Year</p>
                                        <p className="font-medium text-slate-900">{selectedRequest.year}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Request Info */}
                            <div>
                                <h4 className="text-sm font-semibold text-slate-700 mb-3">Request Information</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-slate-500">Type</p>
                                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${getTypeColor(selectedRequest.request_type)}`}>
                                            {selectedRequest.request_type}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Category</p>
                                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getSubTypeColor(selectedRequest.leave_sub_type)}`}>
                                            {selectedRequest.leave_sub_type}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">From Date</p>
                                        <p className="font-medium text-slate-900">{selectedRequest.start_date}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">To Date</p>
                                        <p className="font-medium text-slate-900">{selectedRequest.end_date}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Total Days</p>
                                        <p className="font-medium text-slate-900">{selectedRequest.total_days} days</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Submitted On</p>
                                        <p className="font-medium text-slate-900">{selectedRequest.created_at.toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Reason */}
                            <div>
                                <h4 className="text-sm font-semibold text-slate-700 mb-2">Reason</h4>
                                <div className="bg-slate-50 rounded-lg p-4">
                                    <p className="text-sm text-slate-700">{selectedRequest.reason}</p>
                                </div>
                            </div>

                            {/* Approval Flow */}
                            <div>
                                <h4 className="text-sm font-semibold text-slate-700 mb-3">Approval Flow</h4>
                                <div className="flex items-center gap-2">
                                    {selectedRequest.approval_flow.map((level, index) => (
                                        <React.Fragment key={level}>
                                            <div className={`px-3 py-2 rounded-lg text-sm font-medium ${index === selectedRequest.current_step
                                                ? 'bg-indigo-100 text-indigo-700 border-2 border-indigo-300'
                                                : 'bg-slate-100 text-slate-600'
                                                }`}>
                                                {level}
                                            </div>
                                            {index < selectedRequest.approval_flow.length - 1 && (
                                                <div className="text-slate-400">→</div>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                                <button
                                    onClick={() => {
                                        setShowDetailsModal(false);
                                        handleReject(selectedRequest);
                                    }}
                                    className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition font-medium"
                                >
                                    Reject
                                </button>
                                <button
                                    onClick={() => {
                                        setShowDetailsModal(false);
                                        handleApprove(selectedRequest);
                                    }}
                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                                >
                                    Approve
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Approve Confirmation Modal */}
            {showApproveModal && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                <Check className="text-green-600" size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800">Approve Request</h3>
                        </div>

                        <div className="mb-4 p-3 bg-slate-50 rounded-lg">
                            <p className="text-sm text-slate-600">
                                <span className="font-semibold">{selectedRequest.student_name}</span>
                                {' '}- {selectedRequest.request_type} ({selectedRequest.total_days} days)
                            </p>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Remarks (Optional)
                            </label>
                            <textarea
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                                rows={3}
                                placeholder="Add any comments or notes..."
                            />
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowApproveModal(false);
                                    setRemarks('');
                                }}
                                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmApprove}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                            >
                                Confirm Approval
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Reject Confirmation Modal */}
            {showRejectModal && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                <AlertCircle className="text-red-600" size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800">Reject Request</h3>
                        </div>

                        <div className="mb-4 p-3 bg-slate-50 rounded-lg">
                            <p className="text-sm text-slate-600">
                                <span className="font-semibold">{selectedRequest.student_name}</span>
                                {' '}- {selectedRequest.request_type} ({selectedRequest.total_days} days)
                            </p>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Reason for Rejection <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                                rows={3}
                                placeholder="Please provide a reason for rejection..."
                                required
                            />
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setRemarks('');
                                }}
                                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmReject}
                                disabled={!remarks.trim()}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Confirm Rejection
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
