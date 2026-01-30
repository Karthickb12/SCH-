import React, { useState } from 'react';
import type { UserProfile, Request } from '../types';
import { School, LayoutDashboard, FileText, Clock, CheckCircle, XCircle, Eye, Filter, User, Building, Calendar, AlertCircle, Check, X } from 'lucide-react';

interface Props {
    profile: UserProfile;
    token: string;
}

export default function PrincipalDashboard({ profile }: Props) {
    // Mock stats
    const stats = {
        total: 124,
        pending: 12,
        approved: 98,
        rejected: 14
    };

    const [filterDept, setFilterDept] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterType, setFilterType] = useState('All');
    const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);

    // Mock Requests Data
    const [requests] = useState<Request[]>([
        {
            request_id: 'REQ-2024-001',
            student_id: 'S1',
            student_name: 'Alice Johnson',
            department: 'Computer Science',
            className: 'CS-3A',
            year: 3,
            request_type: 'Leave',
            leave_sub_type: 'Medical',
            start_date: '2024-02-01',
            end_date: '2024-02-03',
            total_days: 3,
            reason: 'High fever and viral infection',
            status: 'Pending',
            current_level: 'HOD',
            approval_flow: ['Advisor', 'HOD'],
            current_step: 1,
            logs: [
                {
                    role: 'Advisor',
                    decision: 'Approved',
                    timestamp: '2024-01-31T10:00:00Z',
                    remarks: 'Medical certificate verified',
                    approved_by: 'ADV-001'
                }
            ]
        },
        {
            request_id: 'REQ-2024-002',
            student_id: 'S2',
            student_name: 'Bob Smith',
            department: 'Mechanical',
            className: 'ME-2B',
            year: 2,
            request_type: 'od',
            leave_sub_type: 'Symposium',
            start_date: '2024-02-05',
            end_date: '2024-02-05',
            total_days: 1,
            reason: 'Representing college in National Tech Symposium',
            status: 'Approved',
            current_level: 'Completed',
            approval_flow: ['Advisor', 'HOD'],
            current_step: 2,
            logs: [
                {
                    role: 'Advisor',
                    decision: 'Approved',
                    timestamp: '2024-02-01T09:00:00Z',
                    remarks: 'Good luck!',
                    approved_by: 'ADV-002'
                },
                {
                    role: 'HOD',
                    decision: 'Approved',
                    timestamp: '2024-02-01T14:00:00Z',
                    remarks: 'Approved',
                    approved_by: 'HOD-MECH'
                }
            ]
        },
        {
            request_id: 'REQ-2024-003',
            student_id: 'S3',
            student_name: 'Charlie Brown',
            department: 'Civil',
            className: 'CV-4A',
            year: 4,
            request_type: 'Leave',
            leave_sub_type: 'Personal',
            start_date: '2024-02-10',
            end_date: '2024-02-12',
            total_days: 3,
            reason: 'Family wedding due to which I cannot attend classes',
            status: 'Rejected',
            current_level: 'Completed',
            approval_flow: ['Advisor'],
            current_step: 1,
            logs: [
                {
                    role: 'Advisor',
                    decision: 'Rejected',
                    timestamp: '2024-02-08T11:00:00Z',
                    remarks: 'Exam week, leave cannot be granted',
                    approved_by: 'ADV-003'
                }
            ]
        }
    ]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-200';
            case 'Approved': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'Rejected': return 'bg-red-50 text-red-700 border-red-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    const handleViewDetails = (request: Request) => {
        setSelectedRequest(request);
        setShowDetailsModal(true);
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-indigo-600 font-medium mb-1">
                            <School size={20} />
                            <span>College Administration</span>
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900">Principal Dashboard</h1>
                        <p className="text-slate-500 mt-1">
                            Welcome back, <span className="font-semibold text-slate-700">{profile.name}</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-3 bg-slate-50 px-5 py-3 rounded-lg border border-slate-200">
                        <div className="p-2 bg-white rounded-full text-slate-600 shadow-sm border border-slate-100">
                            <LayoutDashboard size={20} />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">View</p>
                            <p className="text-base font-bold text-slate-800">College-wide Overview</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Total Requests */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Total Requests</p>
                            <h3 className="text-3xl font-bold text-slate-900">{stats.total}</h3>
                        </div>
                        <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
                            <FileText size={24} />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-slate-500">
                        <span className="text-green-600 font-medium flex items-center gap-1">
                            +12%
                        </span>
                        <span className="ml-2">from last month</span>
                    </div>
                </div>

                {/* Pending Requests */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Pending</p>
                            <h3 className="text-3xl font-bold text-amber-600">{stats.pending}</h3>
                        </div>
                        <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
                            <Clock size={24} />
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-amber-700 font-medium bg-amber-50 inline-block px-2 py-0.5 rounded">
                        Requires Attention
                    </div>
                </div>

                {/* Approved Requests */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Approved</p>
                            <h3 className="text-3xl font-bold text-green-600">{stats.approved}</h3>
                        </div>
                        <div className="p-3 bg-green-50 rounded-lg text-green-600">
                            <CheckCircle size={24} />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-slate-500">
                        <span className="text-slate-600 font-medium">
                            {Math.round((stats.approved / stats.total) * 100)}%
                        </span>
                        <span className="ml-2">approval rate</span>
                    </div>
                </div>

                {/* Rejected Requests */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Rejected</p>
                            <h3 className="text-3xl font-bold text-slate-900">{stats.rejected}</h3>
                        </div>
                        <div className="p-3 bg-red-50 rounded-lg text-red-600">
                            <XCircle size={24} />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-slate-500">
                        <span className="text-slate-600 font-medium">
                            {Math.round((stats.rejected / stats.total) * 100)}%
                        </span>
                        <span className="ml-2">rejection rate</span>
                    </div>
                </div>
            </div>

            {/* All College Requests Section */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">All College Requests</h2>
                        <p className="text-slate-500 text-sm mt-1">Manage and review requests from all departments</p>
                    </div>
                </div>

                <div className="p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
                        <FileText className="text-slate-400" size={32} />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900">Requests Table Container</h3>
                    <p className="text-slate-500 mt-2 max-w-md mx-auto">
                        This section will contain the detailed table of all requests from every department, allowing you to filter, search, and take action.
                    </p>
                </div>
            </div>
        </div>
    );
}
