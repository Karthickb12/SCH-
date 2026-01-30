import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdvisorDashboard from './AdvisorDashboard';
import HodDashboard from './HodDashboard';
import PrincipalDashboard from './PrincipalDashboard';

interface UserProfile {
    uid: string;
    name: string;
    role: 'student' | 'advisor' | 'hod' | 'principal';
    department?: string;
    className?: string;
    year?: number;
}

export default function Dashboard() {
    const { token, user } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const loadProfile = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                console.log('🔄 Loading profile from backend...');

                // Set a timeout for the fetch
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

                // Fetch full user profile from backend
                const res = await fetch('http://127.0.0.1:8000/api/auth/me', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    signal: controller.signal
                });

                clearTimeout(timeoutId);

                if (!res.ok) {
                    console.error('❌ Profile load failed:', res.status);
                    throw new Error(`Failed to load profile: ${res.status}`);
                }

                const data = await res.json();
                console.log('✅ Profile loaded:', data);
                setProfile(data);
            } catch (err: any) {
                console.error('❌ Profile load error:', err);

                if (err.name === 'AbortError') {
                    setError('Request timeout - backend not responding');
                } else {
                    setError('Failed to load profile. Please try logging in again.');
                }
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, [token]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (loading) return <div className="p-8 text-center">Loading Profile...</div>;

    if (error || !profile) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md">
                <h2 className="text-xl font-bold text-red-600 mb-2">Profile Not Found</h2>
                <p className="text-slate-600 mb-4">{error || 'Please login again.'}</p>
                <button onClick={() => navigate('/login')} className="text-indigo-600 hover:underline">Go to Login</button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50">
            <nav className="bg-white shadow-sm border-b border-slate-200 px-4 py-3">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
                            C
                        </div>
                        <span className="font-semibold text-xl text-slate-800">College Portal</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-slate-600">
                            <UserIcon size={18} />
                            <span className="text-sm font-medium">{profile.name} ({profile.role.toUpperCase()})</span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="text-slate-500 hover:text-red-600 transition-colors"
                            title="Sign Out"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                {profile.role === 'student' && <StudentDashboardContent profile={profile} />}
                {profile.role === 'advisor' && <AdvisorDashboard profile={profile} token={token || ''} />}
                {profile.role === 'hod' && <HodDashboard profile={profile} token={token || ''} />}
                {profile.role === 'principal' && <PrincipalDashboard profile={profile} token={token || ''} />}
            </main>
        </div>
    );
}

function StudentDashboardContent({ profile }: { profile: UserProfile }) {
    const [activeTab, setActiveTab] = useState<'new' | 'my-requests'>('new');
    const [formData, setFormData] = useState({
        requestType: 'Leave',
        leaveType: 'Normal',
        startDate: '',
        endDate: '',
        reason: ''
    });

    // Mock data for demonstration
    const mockRequests = [
        {
            id: '1',
            type: 'Leave',
            subType: 'Normal',
            startDate: '2026-02-01',
            endDate: '2026-02-02',
            days: 2,
            reason: 'Family function',
            status: 'Approved',
            currentLevel: 'Completed',
            timeline: [
                { level: 'Advisor', status: 'approved', by: 'Dr. Smith', date: '2026-01-28' },
                { level: 'HOD', status: 'approved', by: 'Dr. Johnson', date: '2026-01-29' }
            ]
        },
        {
            id: '2',
            type: 'OD',
            subType: 'College Event',
            startDate: '2026-02-05',
            endDate: '2026-02-05',
            days: 1,
            reason: 'Annual Day Participation',
            status: 'Pending',
            currentLevel: 'Advisor',
            timeline: [
                { level: 'Advisor', status: 'pending', by: '', date: '' }
            ]
        }
    ];

    const calculateDays = () => {
        if (!formData.startDate || !formData.endDate) return 0;
        const start = new Date(formData.startDate);
        const end = new Date(formData.endDate);
        const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        return diff > 0 ? diff : 0;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved': return 'bg-green-100 text-green-700';
            case 'Rejected': return 'bg-red-100 text-red-700';
            default: return 'bg-amber-100 text-amber-700';
        }
    };

    return (
        <div className="space-y-6">
            {/* Welcome Card */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
                <h1 className="text-2xl font-bold mb-2">Welcome back, {profile.name}!</h1>
                <p className="text-indigo-100">{profile.department} • {profile.className} • Year {profile.year}</p>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                <div className="border-b border-slate-200">
                    <div className="flex">
                        <button
                            onClick={() => setActiveTab('new')}
                            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'new'
                                ? 'border-b-2 border-indigo-600 text-indigo-600'
                                : 'text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            Apply New Request
                        </button>
                        <button
                            onClick={() => setActiveTab('my-requests')}
                            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'my-requests'
                                ? 'border-b-2 border-indigo-600 text-indigo-600'
                                : 'text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            My Requests
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    {activeTab === 'new' && (
                        <div className="max-w-3xl">
                            <h2 className="text-xl font-bold text-slate-800 mb-6">Apply for Leave / OD</h2>

                            <form className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Request Type */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Request Type
                                        </label>
                                        <select
                                            value={formData.requestType}
                                            onChange={(e) => setFormData({ ...formData, requestType: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        >
                                            <option value="Leave">Leave</option>
                                            <option value="OD">On Duty (OD)</option>
                                        </select>
                                    </div>

                                    {/* Leave Type */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Leave Type
                                        </label>
                                        <select
                                            value={formData.leaveType}
                                            onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        >
                                            <option value="Normal">Normal Leave</option>
                                            <option value="Medical">Medical Leave</option>
                                            <option value="Emergency">Emergency Leave</option>
                                            <option value="CollegeEvent">College Event</option>
                                        </select>
                                    </div>

                                    {/* Start Date */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Start Date
                                        </label>
                                        <input
                                            type="date"
                                            value={formData.startDate}
                                            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        />
                                    </div>

                                    {/* End Date */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            End Date
                                        </label>
                                        <input
                                            type="date"
                                            value={formData.endDate}
                                            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Total Days Display */}
                                {formData.startDate && formData.endDate && (
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <p className="text-sm text-blue-800">
                                            <strong>Total Days:</strong> {calculateDays()} day(s)
                                        </p>
                                    </div>
                                )}

                                {/* Reason */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Reason
                                    </label>
                                    <textarea
                                        value={formData.reason}
                                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                        rows={4}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                                        placeholder="Please provide a detailed reason for your request..."
                                    />
                                </div>

                                {/* Submit Button */}
                                <div className="flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ requestType: 'Leave', leaveType: 'Normal', startDate: '', endDate: '', reason: '' })}
                                        className="px-6 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition"
                                    >
                                        Clear
                                    </button>
                                    <button
                                        type="submit"
                                        onClick={(e) => { e.preventDefault(); alert('UI Only - Backend not connected yet'); }}
                                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition"
                                    >
                                        Submit Request
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {activeTab === 'my-requests' && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-bold text-slate-800 mb-4">My Requests</h2>

                            {/* Requests Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-slate-50 border-b-2 border-slate-200">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-600">Type</th>
                                            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-600">Period</th>
                                            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-600">Days</th>
                                            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-600">Status</th>
                                            <th className="px-6 py-3 text-left text-sm font-semibold text-slate-600">Current Level</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {mockRequests.map(req => (
                                            <tr key={req.id} className="hover:bg-slate-50 transition">
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-slate-900">{req.type}</div>
                                                    <div className="text-xs text-slate-500">{req.subType}</div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-slate-600">
                                                    {req.startDate} to {req.endDate}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-slate-600">{req.days}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(req.status)}`}>
                                                        {req.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-slate-600">{req.currentLevel}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Request Status Timeline */}
                            <div className="mt-8 space-y-4">
                                <h3 className="text-lg font-bold text-slate-800">Request Status Timeline</h3>

                                {mockRequests.map(req => (
                                    <div key={req.id} className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h4 className="font-semibold text-slate-900">{req.type} - {req.subType}</h4>
                                                <p className="text-sm text-slate-500">{req.startDate} to {req.endDate} ({req.days} days)</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(req.status)}`}>
                                                {req.status}
                                            </span>
                                        </div>

                                        {/* Timeline Stepper */}
                                        <div className="relative">
                                            <div className="flex items-center justify-between">
                                                {req.timeline.map((step, idx) => (
                                                    <div key={idx} className="flex flex-col items-center flex-1">
                                                        {/* Step Circle */}
                                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${step.status === 'approved' ? 'bg-green-500 text-white' :
                                                            step.status === 'rejected' ? 'bg-red-500 text-white' :
                                                                'bg-slate-300 text-slate-600'
                                                            }`}>
                                                            {idx + 1}
                                                        </div>

                                                        {/* Step Label */}
                                                        <div className="mt-2 text-center">
                                                            <p className="text-sm font-medium text-slate-900">{step.level}</p>
                                                            {step.by && <p className="text-xs text-slate-500">{step.by}</p>}
                                                            {step.date && <p className="text-xs text-slate-400">{step.date}</p>}
                                                        </div>

                                                        {/* Connecting Line */}
                                                        {idx < req.timeline.length - 1 && (
                                                            <div className="absolute top-5 left-0 right-0 h-0.5 bg-slate-300 -z-10" style={{ width: `${100 / req.timeline.length}%`, left: `${(idx + 0.5) * (100 / req.timeline.length)}%` }} />
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
