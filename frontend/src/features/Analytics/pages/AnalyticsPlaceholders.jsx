import React from 'react';

const PlaceholderPage = ({ title, description }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <div className="inline-block p-4 bg-blue-50 text-blue-600 rounded-full mb-6">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">{description}</p>
    </div>
);

export const BusinessIntelligenceCenter = () => <PlaceholderPage title="Business Intelligence Center" description="Explore data cubes and perform multi-dimensional analysis." />;
export const ReportHistory = () => <PlaceholderPage title="Report History" description="View and download previously generated scheduled and manual reports." />;
export const MetricsExplorer = () => <PlaceholderPage title="Metrics Explorer" description="Deep dive into specific Business Metrics with dynamic charting." />;
export const RealTimeAnalytics = () => <PlaceholderPage title="Real-Time Analytics" description="Monitor the live Event Bus stream, active users, and concurrent exams." />;
export const PipelineMonitor = () => <PlaceholderPage title="ETL Pipeline Monitor" description="Track the status of background Data Warehouse aggregation jobs." />;
export const KPIManagement = () => <PlaceholderPage title="KPI Management" description="Set and track organizational targets and goals." />;
