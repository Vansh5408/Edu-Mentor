import React from 'react';

const PlaceholderPage = ({ title, description }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <div className="inline-block p-4 bg-indigo-50 text-indigo-500 rounded-full mb-6">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">{description}</p>
    </div>
);

export const ExpenseManagement = () => <PlaceholderPage title="Expense Management" description="Submit, approve, and track operational and infrastructure expenses." />;
export const BudgetPlanner = () => <PlaceholderPage title="Budget Planner" description="Set up departmental budgets and track actual spending against targets." />;
export const RevenueAnalytics = () => <PlaceholderPage title="Revenue Analytics" description="Deep dive into course sales, subscription renewals, and MRR growth." />;
export const FinancialReports = () => <PlaceholderPage title="Financial Reports" description="Generate Balance Sheets, Income Statements, and Ledger Exports." />;
