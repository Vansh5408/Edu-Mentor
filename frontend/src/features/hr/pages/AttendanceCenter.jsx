import React, { useEffect, useState } from 'react';
import { useHR } from '../../../context/HRContext';

const AttendanceCenter = () => {
    const { leaves, recordAttendance, submitLeave, fetchLeaves } = useHR();
    
    const [isRequestingLeave, setIsRequestingLeave] = useState(false);
    const [leaveForm, setLeaveForm] = useState({
        leaveType: 'Annual', startDate: '', endDate: '', reason: ''
    });

    useEffect(() => {
        fetchLeaves();
    }, [fetchLeaves]);

    const handleClock = async (action) => {
        await recordAttendance(action);
    };

    const handleLeaveSubmit = async (e) => {
        e.preventDefault();
        await submitLeave(leaveForm);
        setIsRequestingLeave(false);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Attendance & Leave Center</h1>
                    <p className="text-gray-500 mt-1 text-sm">Clock in/out and manage your time off</p>
                </div>
                <div className="space-x-3">
                    <button onClick={() => handleClock('clockIn')} className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg font-semibold shadow-md transition text-sm">
                        Clock In
                    </button>
                    <button onClick={() => handleClock('clockOut')} className="bg-gray-800 hover:bg-gray-900 text-white px-5 py-2 rounded-lg font-semibold shadow-md transition text-sm">
                        Clock Out
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                        <h2 className="font-bold text-gray-800">Your Leave History</h2>
                        <button onClick={() => setIsRequestingLeave(!isRequestingLeave)} className="text-indigo-600 text-sm font-semibold hover:text-indigo-800">
                            {isRequestingLeave ? 'Cancel Request' : '+ Request Leave'}
                        </button>
                    </div>

                    {isRequestingLeave && (
                        <div className="p-5 bg-gray-50 border-b border-gray-100 animate-fade-in">
                            <form onSubmit={handleLeaveSubmit} className="space-y-4">
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">Leave Type</label>
                                        <select value={leaveForm.leaveType} onChange={e=>setLeaveForm({...leaveForm, leaveType: e.target.value})} className="w-full border rounded p-2 text-sm">
                                            <option>Annual</option>
                                            <option>Sick</option>
                                            <option>Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">Start Date</label>
                                        <input type="date" required value={leaveForm.startDate} onChange={e=>setLeaveForm({...leaveForm, startDate: e.target.value})} className="w-full border rounded p-2 text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">End Date</label>
                                        <input type="date" required value={leaveForm.endDate} onChange={e=>setLeaveForm({...leaveForm, endDate: e.target.value})} className="w-full border rounded p-2 text-sm" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1">Reason</label>
                                    <textarea required value={leaveForm.reason} onChange={e=>setLeaveForm({...leaveForm, reason: e.target.value})} className="w-full border rounded p-2 text-sm" rows="2"></textarea>
                                </div>
                                <div className="flex justify-end">
                                    <button type="submit" className="bg-indigo-600 text-white px-5 py-2 rounded font-bold text-sm">Submit Request</button>
                                </div>
                            </form>
                        </div>
                    )}

                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                            <tr>
                                <th className="px-6 py-3">Type</th>
                                <th className="px-6 py-3">Dates</th>
                                <th className="px-6 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {leaves.map(l => (
                                <tr key={l._id}>
                                    <td className="px-6 py-4 font-semibold text-gray-800">{l.leaveType}</td>
                                    <td className="px-6 py-4 text-xs">
                                        {new Date(l.startDate).toLocaleDateString()} to {new Date(l.endDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                            l.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                            l.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-red-100 text-red-700'
                                        }`}>
                                            {l.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {leaves.length === 0 && <tr><td colSpan="3" className="p-6 text-center text-gray-400">No leave requests found.</td></tr>}
                        </tbody>
                    </table>
                </div>

                {}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 self-start">
                    <h3 className="font-bold text-gray-800 mb-4">Leave Balances</h3>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="font-semibold text-gray-700">Annual Leave</span>
                                <span className="text-gray-500">14 / 21 Days</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className="bg-indigo-600 h-2 rounded-full" style={{width: '66%'}}></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="font-semibold text-gray-700">Sick Leave</span>
                                <span className="text-gray-500">2 / 10 Days</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className="bg-emerald-500 h-2 rounded-full" style={{width: '20%'}}></div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AttendanceCenter;
