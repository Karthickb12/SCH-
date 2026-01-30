import React, { useState } from 'react';
import type { UserProfile, Request } from '../types';
import { FileText, Check, X, AlertCircle, Building, Users } from 'lucide-react';

interface Props {
    profile: UserProfile;
    token: string;
}

export default function HodDashboard({ profile, token }: Props) {
    // Mock data for UI demonstration
    const [requests] = useState<Request[]>([
        {
            request_id: '101',
            student_id: 'student4',
            student_name: 'David Wilson',
            department: profile.department || 'Computer Science',
            className: 'CS-3B',
            year: 3,
            request_type: 'Leave',
            leave_sub_type: 'Medical',
            start_date: '2026-02-10',
            end_date: '2026-02-12',
            total_days: 3,
            reason: 'Recovering from viral fever. Medical certificate attached.',
            approval_flow: ['Advisor', 'HOD', 'Principal'],
            current_step: 1,
            current_level: 'HOD',
            status: 'Pending',
            created_at: '2026-02-01T09:00:00',
            logs: [
                {
                    approved_by: 'advisor1',
                    role: 'Advisor',
                    decision: 'Approved',
                    timestamp: '2026-02-01T10:00:00',
                    remarks: 'Recommended'
                }
            ]
        },
        {
            request_id: '102',
            student_id: 'student5',
            student_name: 'Eva Green',
            department: profile.department || 'Computer Science',
            className: 'CS-4A',
            year: 4,
            request_type: 'OD',
            leave_sub_type: 'CollegeEvent',
            start_date: '2026-02-15',
            end_date: '2026-02-15',
            total_days: 1,
            reason: 'Technical Symposium Presentation.',
            approval_flow: ['Advisor', 'HOD'],
            current_step: 1,
            current_level: 'HOD',
            status: 'Pending',
            created_at: '2026-02-02T14:30:00',
            logs: [
                {
                    approved_by: 'advisor2',
                    role: 'Advisor',
                    decision: 'Approved',
                    timestamp: '2026-02-03T09:15:00',
                    remarks: 'Good exposure for students'
                }
            ]
        }
    ]);

    const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [remarks, setRemarks] = useState('');

    const [loading, setLoading] = useState(true);

    // Simulate loading on mount
    React.useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 1000);
        return () => clearTimeout(timer);
    }, []);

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
        console.log('Approving request:', selectedRequest?.request_id, 'with remarks:', remarks);
        alert(`✅ Request approved! (UI only - backend integration pending)`);
        setShowApproveModal(false);
        setRemarks('');
    };

    const confirmReject = () => {
        console.log('Rejecting request:', selectedRequest?.request_id, 'with remarks:', remarks);
        alert(`❌ Request rejected! (UI only - backend integration pending)`);
        setShowRejectModal(false);
        setRemarks('');
    };

    const getTypeColor = (type: string) => {
        return type === 'Leave' ? 'text-blue-600 bg-blue-50' : 'text-purple-600 bg-purple-50';
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved': return 'bg-green-100 text-green-700 border-green-200';
            case 'Rejected': return 'bg-red-100 text-red-700 border-red-200';
            case 'Pending': return 'bg-amber-100 text-amber-700 border-amber-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-indigo-600 font-medium mb-1">
                            <Building size={18} />
                            <span>Department of {profile.department || 'N/A'}</span>
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900">HOD Dashboard</h1>
                        <p className="text-slate-500 mt-1">
                            Welcome back, <span className="font-semibold text-slate-700">{profile.name}</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-3 bg-indigo-50 px-5 py-3 rounded-lg border border-indigo-100">
                        <div className="p-2 bg-indigo-100 rounded-full text-indigo-600">
                            <Users size={24} />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-indigo-500 uppercase tracking-wide">Pending Actions</p>
                            <p className="text-xl font-bold text-indigo-900">
                                {requests.filter(r => r.current_level === 'HOD' && r.status === 'Pending').length} Request(s)
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pending Requests Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <FileText size={18} className="text-slate-500" />
                        Pending Department Requests
                    </h3>
                </div>

                {loading ? (
                    <div className="p-6">
                        <div className="animate-pulse space-y-4">
                            <div className="h-8 bg-slate-100 rounded w-full mb-6"></div>
                            {[1, 2, 3].map(i => (
                                <div key={i} className="flex gap-4">
                                    <div className="h-10 bg-slate-50 rounded w-1/6"></div>
                                    <div className="h-10 bg-slate-50 rounded w-1/4"></div>
                                    <div className="h-10 bg-slate-50 rounded w-1/6"></div>
                                    <div className="h-10 bg-slate-50 rounded w-1/6"></div>
                                    <div className="h-10 bg-slate-50 rounded w-1/4"></div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : requests.filter(r => r.current_level === 'HOD' && r.status === 'Pending').length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Check className="text-slate-300" size={32} />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 mb-1">No pending requests</h3>
                        <p className="text-slate-500">You're all caught up! There are no requests waiting for your approval.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3 font-semibold text-slate-600 whitespace-nowrap">Request ID</th>
                                    <th className="px-6 py-3 font-semibold text-slate-600 whitespace-nowrap">Student Name</th>
                                    <th className="px-6 py-3 font-semibold text-slate-600 whitespace-nowrap">Class</th>
                                    <th className="px-6 py-3 font-semibold text-slate-600 whitespace-nowrap">Year</th>
                                    <th className="px-6 py-3 font-semibold text-slate-600 whitespace-nowrap">Request Type</th>
                                    <th className="px-6 py-3 font-semibold text-slate-600 whitespace-nowrap">Leave Sub-Type</th>
                                    <th className="px-6 py-3 font-semibold text-slate-600 whitespace-nowrap">Total Days</th>
                                    <th className="px-6 py-3 font-semibold text-slate-600 whitespace-nowrap">Status</th>
                                    <th className="px-6 py-3 font-semibold text-slate-600 whitespace-nowrap">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {requests.filter(r => r.current_level === 'HOD' && r.status === 'Pending').map(req => (
                                    <tr key={req.request_id} className="hover:bg-slate-50 transition">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="font-mono text-xs text-slate-500">#{req.request_id}</span>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                                            {req.student_name}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                                            {req.className}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                                            {req.year}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${getTypeColor(req.request_type)}`}>
                                                {req.request_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                                            {req.leave_sub_type}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                                            {req.total_days} Day(s)
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(req.status)}`}>
                                                {req.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <button
                                                onClick={() => handleViewDetails(req)}
                                                className="px-3 py-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition font-medium text-sm flex items-center gap-1.5 border border-indigo-200"
                                            >
                                                <FileText size={14} />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Request Details Modal */}
            {showDetailsModal && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl p-4 md:p-6 my-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-slate-800">Review Request</h3>
                            <button onClick={() => setShowDetailsModal(false)} className="p-2 -mr-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Left Column: Info */}
                            <div className="md:col-span-2 space-y-6">
                                <section>
                                    <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Student Details</h4>
                                    <div className="bg-slate-50 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="sm:col-span-2">
                                            <p className="text-xs text-slate-500">Name</p>
                                            <p className="font-medium text-slate-900">{selectedRequest.student_name}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-500">Department</p>
                                            <p className="font-medium text-slate-900">{selectedRequest.department}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-500">Class & Year</p>
                                            <p className="font-medium text-slate-900">{selectedRequest.className} - Year {selectedRequest.year}</p>
                                        </div>
                                    </div>
                                </section>

                                <section>
                                    <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Request Details</h4>
                                    <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                                        <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                                            <span className="text-slate-600">Type</span>
                                            <span className="font-medium">{selectedRequest.request_type} / {selectedRequest.leave_sub_type}</span>
                                        </div>
                                        <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                                            <span className="text-slate-600">Duration</span>
                                            <span className="font-medium">{selectedRequest.start_date} to {selectedRequest.end_date} ({selectedRequest.total_days} days)</span>
                                        </div>
                                        <div className="pt-2 border-t border-slate-200 mt-2">
                                            <p className="text-slate-600 mb-1">Reason:</p>
                                            <p className="text-slate-800 italic">"{selectedRequest.reason}"</p>
                                        </div>
                                    </div>
                                </section>
                            </div>

                            {/* Right Column: Timeline & Action */}
                            <div className="space-y-6">
                                <section>
                                    <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Approval Timeline</h4>
                                    <div className="relative pl-4 border-l-2 border-slate-200 space-y-6">
                                        {/* Previous Approvals */}
                                        {selectedRequest.logs.map((log, idx) => (
                                            <div key={idx} className="relative">
                                                <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-green-500 border-2 border-white"></div>
                                                <p className="text-sm font-bold text-slate-800">{log.role}</p>
                                                <p className="text-xs text-green-600 font-medium">Approved</p>
                                                {log.remarks && <p className="text-xs text-slate-500 italic mt-1">"{log.remarks}"</p>}
                                                <p className="text-[10px] text-slate-400 mt-1">{log.timestamp.toLocaleString()}</p>
                                            </div>
                                        ))}

                                        {/* Current Step */}
                                        <div className="relative">
                                            <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-indigo-500 border-2 border-white animate-pulse"></div>
                                            <p className="text-sm font-bold text-indigo-700">HOD (You)</p>
                                            <p className="text-xs text-indigo-600 font-medium">Pending Review</p>
                                        </div>
                                    </div>
                                </section>

                                <div className="space-y-3 pt-6 border-t border-slate-100">
                                    <button
                                        onClick={() => { setShowDetailsModal(false); handleApprove(selectedRequest); }}
                                        className="w-full py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed"
                                        disabled={selectedRequest.request_type === 'Archived'} // Example disabled condition
                                    >
                                        Approve Request
                                    </button>
                                    <button
                                        onClick={() => { setShowDetailsModal(false); handleReject(selectedRequest); }}
                                        className="w-full py-2.5 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Reject Request
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Approval Modal */}
            {showApproveModal && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                                <Check className="text-green-600" size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800">Approve as HOD</h3>
                        </div>
                        <p className="text-slate-600 mb-6">
                            You are approving leave for <span className="font-semibold">{selectedRequest.student_name}</span>.
                            This action will forward the request to the Next Level (if any) or Finalize it.
                        </p>
                        <textarea
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-green-500 mb-6"
                            placeholder="Add remarks (optional)..."
                            rows={3}
                        />
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowApproveModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                            <button onClick={confirmApprove} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Confirm</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {showRejectModal && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                <AlertCircle className="text-red-600" size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800">Reject Request</h3>
                        </div>
                        <p className="text-slate-600 mb-6">
                            This will reject the request for <span className="font-semibold">{selectedRequest.student_name}</span>. This action cannot be undone.
                        </p>
                        <textarea
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-red-500 mb-6"
                            placeholder="Reason for rejection (Required)..."
                            rows={3}
                        />
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowRejectModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                            <button onClick={confirmReject} disabled={!remarks.trim()} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">Reject</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
