import React, { useEffect } from 'react';
import { useHR } from '../../../context/HRContext';

const HRDashboard = () => {
    const { dashboardData, fetchDashboardData, loading } = useHR();

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    if (loading || !dashboardData) {
        return <div className="p-10 text-center text-gray-400">Loading HR metrics...</div>;
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Human Resources Dashboard</h1>
                    <p className="text-gray-500 mt-1 text-sm">Enterprise overview of staff and operations</p>
                </div>
                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-semibold shadow-md transition text-sm">
                    + Onboard Employee
                </button>
            </div>

            {}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                        <svg className="w-16 h-16 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                    </div>
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">Total Headcount</h3>
                    <p className="text-3xl font-bold text-gray-900">{dashboardData.headcount || 0}</p>
                    <p className="text-xs text-green-600 mt-2 font-semibold">Active Employees</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">Pending Leave Requests</h3>
                    <p className="text-3xl font-bold text-gray-900">{dashboardData.pendingLeaves || 0}</p>
                    <p className="text-xs text-yellow-600 mt-2 font-semibold">Requires Manager Approval</p>
                </div>
                
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">Attendance Today</h3>
                    <p className="text-3xl font-bold text-gray-900">92%</p>
                    <p className="text-xs text-gray-500 mt-2 font-semibold">Across all campuses</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden bg-gradient-to-br from-indigo-50 to-white">
                    <h3 className="text-sm font-semibold text-indigo-800 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        AI Insights Available
                    </h3>
                    <p className="text-3xl font-bold text-gray-900">2</p>
                    <p className="text-xs text-indigo-600 mt-2 font-semibold">Burnout Risks Detected</p>
                </div>
            </div>

            {}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-96 flex items-center justify-center">
                    <div className="text-center">
                        <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                        <p className="text-gray-500 font-semibold">Department Headcount Chart</p>
                        <p className="text-xs text-gray-400 mt-1">Requires Chart.js integration</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="font-bold text-gray-800 mb-4">Pending Leave Requests</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center pb-3 border-b border-gray-50">
                            <div>
                                <p className="text-sm font-semibold text-gray-800">John Doe</p>
                                <p className="text-xs text-gray-500">Sick Leave (2 Days)</p>
                            </div>
                            <span className="text-xs bg-yellow-100 text-yellow-700 font-bold px-2 py-1 rounded">Pending</span>
                        </div>
                        <div className="flex justify-between items-center pb-3 border-b border-gray-50">
                            <div>
                                <p className="text-sm font-semibold text-gray-800">Sarah Smith</p>
                                <p className="text-xs text-gray-500">Annual Leave (1 Week)</p>
                            </div>
                            <span className="text-xs bg-yellow-100 text-yellow-700 font-bold px-2 py-1 rounded">Pending</span>
                        </div>
                    </div>
                    <button className="w-full mt-6 text-sm text-indigo-600 font-semibold hover:text-indigo-800">Manage All Requests →</button>
                </div>
            </div>
        </div>
    );
};

export default HRDashboard;
