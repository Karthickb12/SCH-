import React, { useEffect, useState } from 'react';
import type { UserProfile, Request } from '../types';
import { fetchWithAuth } from '../utils';
import { Plus, XCircle, AlertCircle, Calendar } from 'lucide-react';

interface Props {
    profile: UserProfile;
    token: string;
}

export default function StudentDashboard({ profile, token }: Props) {
    const [requests, setRequests] = useState<Request[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [validationError, setValidationError] = useState('');

    // Form State
    const [formData, setFormData] = useState({
        request_type: 'Leave',
        leave_sub_type: 'Normal',
        start_date: '',
        end_date: '',
        reason: ''
    });

    // Auto-calculate total days
    const calculateTotalDays = (): number => {
        if (!formData.start_date || !formData.end_date) return 0;

        const start = new Date(formData.start_date);
        const end = new Date(formData.end_date);

        if (end < start) return 0;

        const diffTime = end.getTime() - start.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        return diffDays;
    };

    const totalDays = calculateTotalDays();

    const loadRequests = async () => {
        try {
            const data = await fetchWithAuth('/requests/', token);
            setRequests(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        loadRequests();
    }, [token]);

    // Reset leave_sub_type when switching to OD
    useEffect(() => {
        if (formData.request_type === 'OD') {
            setFormData(prev => ({ ...prev, leave_sub_type: 'Normal' }));
        }
    }, [formData.request_type]);

    const validateForm = (): boolean => {
        setValidationError('');

        if (!formData.start_date || !formData.end_date) {
            setValidationError('Please select both start and end dates');
            return false;
        }

        const start = new Date(formData.start_date);
        const end = new Date(formData.end_date);

        if (end < start) {
            setValidationError('End date cannot be before start date');
            return false;
        }

        if (!formData.reason.trim()) {
            setValidationError('Please provide a reason');
            return false;
        }

        if (formData.reason.trim().length < 10) {
            setValidationError('Reason must be at least 10 characters');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        // Prepare payload for backend submission
        const payload = {
            request_type: formData.request_type,
            leave_sub_type: formData.request_type === 'Leave' ? formData.leave_sub_type : null,
            start_date: formData.start_date,
            end_date: formData.end_date,
            total_days: totalDays,
            reason: formData.reason.trim()
        };

        console.log('📤 Submitting Payload:', payload);

        try {
            await fetchWithAuth('/requests/', token, {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            // Reset form and close modal
            setShowModal(false);
            setFormData({
                request_type: 'Leave',
                leave_sub_type: 'Normal',
                start_date: '',
                end_date: '',
                reason: ''
            });
            setValidationError('');

            // Reload requests
            loadRequests();

            alert('✅ Request submitted successfully!');
        } catch (err) {
            console.error('Submit error:', err);
            setValidationError('Failed to submit request. Please try again.');
        }
    };

    const statusColor = (status: string) => {
        switch (status) {
            case 'Approved': return 'text-green-600 bg-green-50';
            case 'Rejected': return 'text-red-600 bg-red-50';
            default: return 'text-amber-600 bg-amber-50';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">My Requests</h2>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                    <Plus size={18} /> New Request
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-600">Type</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Period</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Days</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Status</th>
                            <th className="px-6 py-4 font-semibold text-slate-600">Current Level</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {requests.map(req => (
                            <tr key={req.request_id} className="hover:bg-slate-50 transition">
                                <td className="px-6 py-4">
                                    <div className="font-medium text-slate-900">{req.request_type}</div>
                                    <div className="text-xs text-slate-500">{req.leave_sub_type}</div>
                                </td>
                                <td className="px-6 py-4 text-slate-600">
                                    {req.start_date} - {req.end_date}
                                </td>
                                <td className="px-6 py-4 text-slate-600">{req.total_days}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor(req.status)}`}>
                                        {req.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-slate-600">
                                    {req.status === 'Pending' ? req.current_level : '-'}
                                </td>
                            </tr>
                        ))}
                        {requests.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No requests found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">New Request</h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                <XCircle size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Validation Error Alert */}
                            {validationError && (
                                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                                    <AlertCircle size={18} />
                                    <span className="text-sm">{validationError}</span>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">Request Type</label>
                                    <select
                                        className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        value={formData.request_type}
                                        onChange={e => setFormData({ ...formData, request_type: e.target.value })}
                                    >
                                        <option value="Leave">Leave</option>
                                        <option value="OD">On Duty (OD)</option>
                                    </select>
                                </div>

                                {/* Conditional: Only show Leave Sub-Type when request_type is "Leave" */}
                                {formData.request_type === 'Leave' && (
                                    <div>
                                        <label className="block text-sm font-medium mb-1 text-slate-700">Leave Category</label>
                                        <select
                                            className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            value={formData.leave_sub_type}
                                            onChange={e => setFormData({ ...formData, leave_sub_type: e.target.value })}
                                        >
                                            <option value="Normal">Normal</option>
                                            <option value="Medical">Medical</option>
                                            <option value="Emergency">Emergency</option>
                                            <option value="CollegeEvent">College Event</option>
                                        </select>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">From Date</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        value={formData.start_date}
                                        min={new Date().toISOString().split('T')[0]}
                                        onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-slate-700">To Date</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        value={formData.end_date}
                                        min={formData.start_date || new Date().toISOString().split('T')[0]}
                                        onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                                    />
                                </div>
                            </div>

                            {/* Total Days Display */}
                            {totalDays > 0 && (
                                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-indigo-800">
                                        <Calendar size={20} />
                                        <span className="font-medium">Total Days:</span>
                                    </div>
                                    <span className="text-2xl font-bold text-indigo-600">{totalDays}</span>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium mb-1 text-slate-700">Reason</label>
                                <textarea
                                    required
                                    className="w-full border border-slate-300 rounded-lg p-2 h-24 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                                    value={formData.reason}
                                    onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                    placeholder="Please provide a detailed reason (minimum 10 characters)..."
                                />
                                <div className="text-xs text-slate-500 mt-1">
                                    {formData.reason.length} / 10 characters minimum
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                                >
                                    Submit Request
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
