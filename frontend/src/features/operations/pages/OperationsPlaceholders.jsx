import React from 'react';

const PlaceholderPage = ({ title, description }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <div className="inline-block p-4 bg-gray-100 text-gray-600 rounded-full mb-6">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">{description}</p>
    </div>
);

export const MetricsExplorer = () => <PlaceholderPage title="Metrics Explorer" description="Query and visualize Prometheus-style time-series metrics." />;
export const ServiceStatus = () => <PlaceholderPage title="Public Status Page" description="Configure the external status page for users." />;
export const AlertManager = () => <PlaceholderPage title="Alert Manager" description="Configure thresholds and routing to PagerDuty/Slack." />;
export const BackupCenter = () => <PlaceholderPage title="Disaster Recovery" description="View automated backups and test DR procedures." />;
export const CapacityPlanning = () => <PlaceholderPage title="Capacity Planning" description="Forecast database growth and API load." />;
export const ErrorLogs = () => <PlaceholderPage title="Error Logs (Sentry View)" description="View unhandled exceptions, stack traces, and request contexts." />;
