import React, { useEffect } from 'react';
import { useFinance } from '../../../context/FinanceContext';

const FinanceDashboard = () => {
    const { dashboardMetrics, fetchDashboardMetrics, loading } = useFinance();

    useEffect(() => {
        fetchDashboardMetrics();
    }, [fetchDashboardMetrics]);

    if (loading || !dashboardMetrics) {
        return <div className="p-10 text-center text-gray-400">Loading financial data...</div>;
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Finance & Accounting Dashboard</h1>
                    <p className="text-gray-500 mt-1 text-sm">Real-time overview of enterprise financial health</p>
                </div>
                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-semibold shadow-md transition text-sm">
                    Export Financial Report
                </button>
            </div>

            {}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <svg className="w-16 h-16 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">Total Revenue (All Time)</h3>
                    <p className="text-3xl font-bold text-gray-900">${dashboardMetrics.totalRevenue.toLocaleString()}</p>
                    <p className="text-xs text-green-600 mt-2 font-semibold">↑ +12% from last month</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">Total Expenses</h3>
                    <p className="text-3xl font-bold text-gray-900">${dashboardMetrics.totalExpenses.toLocaleString()}</p>
                    <p className="text-xs text-red-600 mt-2 font-semibold">↓ Review Infrastructure Costs</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">Net Profit Margin</h3>
                    <p className={`text-3xl font-bold ${dashboardMetrics.profitMargin > 20 ? 'text-green-600' : 'text-yellow-600'}`}>
                        {dashboardMetrics.profitMargin}%
                    </p>
                    <p className="text-xs text-gray-500 mt-2 font-semibold">Net Profit: ${dashboardMetrics.netProfit.toLocaleString()}</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                    <h3 className="text-sm font-semibold text-gray-500 mb-2">Outstanding Payments</h3>
                    <p className="text-3xl font-bold text-gray-900">${dashboardMetrics.outstandingPayments.toLocaleString()}</p>
                    <p className="text-xs text-gray-500 mt-2 font-semibold">From overdue invoices</p>
                </div>
            </div>

            {}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-96 flex items-center justify-center">
                    <div className="text-center">
                        <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"></path></svg>
                        <p className="text-gray-500 font-semibold">Revenue vs Expense Chart (Placeholder)</p>
                        <p className="text-xs text-gray-400 mt-1">Requires Recharts integration</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="font-bold text-gray-800 mb-4">Recent Ledger Activity</h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center pb-3 border-b border-gray-50">
                            <div>
                                <p className="text-sm font-semibold text-gray-800">Invoice Payment</p>
                                <p className="text-xs text-gray-500">INV-12049102</p>
                            </div>
                            <span className="text-sm font-bold text-green-600">+$1,500.00</span>
                        </div>
                        <div className="flex justify-between items-center pb-3 border-b border-gray-50">
                            <div>
                                <p className="text-sm font-semibold text-gray-800">AWS Infrastructure</p>
                                <p className="text-xs text-gray-500">Operating Expense</p>
                            </div>
                            <span className="text-sm font-bold text-gray-900">-$450.00</span>
                        </div>
                        <div className="flex justify-between items-center pb-3 border-b border-gray-50">
                            <div>
                                <p className="text-sm font-semibold text-gray-800">Subscription Renewal</p>
                                <p className="text-xs text-gray-500">Enterprise Plan</p>
                            </div>
                            <span className="text-sm font-bold text-green-600">+$5,000.00</span>
                        </div>
                    </div>
                    <button className="w-full mt-6 text-sm text-indigo-600 font-semibold hover:text-indigo-800">View General Ledger →</button>
                </div>
            </div>
        </div>
    );
};

export default FinanceDashboard;
