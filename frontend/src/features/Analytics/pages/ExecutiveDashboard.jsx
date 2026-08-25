import React, { useEffect } from 'react';
import { useAnalyticsPlatform } from '../../../context/AnalyticsPlatformContext';
import { useAuth } from '../../../contexts/AuthContext';

const ExecutiveDashboard = () => {
    const { dashboardLayout, fetchDashboardLayout, loading } = useAnalyticsPlatform();
    const { user } = useAuth();

    useEffect(() => {
        fetchDashboardLayout();
    }, [fetchDashboardLayout]);

    if (loading) return <div className="p-6">Loading Dashboard...</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Executive Dashboard</h1>
                    <p className="text-gray-500 mt-1">Welcome back, {user?.name}. Here is your overview.</p>
                </div>
                <button className="px-4 py-2 bg-white border border-gray-300 rounded shadow-sm text-sm font-semibold hover:bg-gray-50 text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
                    Edit Layout
                </button>
            </div>

            {}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="text-sm font-medium text-gray-500 mb-1">Total Revenue</div>
                    <div className="text-3xl font-bold text-gray-900">$124,500</div>
                    <div className="text-sm text-green-600 mt-2 flex items-center font-medium">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
                        12.5% from last month
                    </div>
                </div>

                {}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="text-sm font-medium text-gray-500 mb-1">Active Students</div>
                    <div className="text-3xl font-bold text-gray-900">8,234</div>
                    <div className="text-sm text-green-600 mt-2 flex items-center font-medium">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
                        3.2% from last month
                    </div>
                </div>

                {}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="text-sm font-medium text-gray-500 mb-1">Course Completions</div>
                    <div className="text-3xl font-bold text-gray-900">1,430</div>
                    <div className="text-sm text-red-600 mt-2 flex items-center font-medium">
                        <svg className="w-4 h-4 mr-1 transform rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
                        1.5% from last month
                    </div>
                </div>
                
                {}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="text-sm font-medium text-gray-500 mb-1">AI Copilot Usage</div>
                    <div className="text-3xl font-bold text-gray-900">45k reqs</div>
                    <div className="text-sm text-green-600 mt-2 flex items-center font-medium">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
                        42% from last month
                    </div>
                </div>
            </div>

            {}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
                <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[300px] flex items-center justify-center">
                    <div className="text-gray-400 flex flex-col items-center">
                        <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"></path></svg>
                        <span>Revenue Growth Chart Placeholder</span>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[300px] flex items-center justify-center">
                    <div className="text-gray-400 flex flex-col items-center">
                        <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path></svg>
                        <span>Demographics Pie Chart</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExecutiveDashboard;
