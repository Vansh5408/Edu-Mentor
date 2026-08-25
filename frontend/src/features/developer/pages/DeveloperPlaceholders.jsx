import React from 'react';

const PlaceholderPage = ({ title, description }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <div className="inline-block p-4 bg-gray-100 text-gray-600 rounded-full mb-6">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">{description}</p>
    </div>
);

export const DeveloperPortal = () => <PlaceholderPage title="Developer Portal Dashboard" description="Overview of API usage, rate limit status, and application metrics." />;
export const IntegrationHub = () => <PlaceholderPage title="Integration Hub" description="Configure first-party abstractions for Zoom, Google Workspace, and Microsoft 365." />;
export const PluginMarketplace = () => <PlaceholderPage title="Plugin Marketplace" description="Browse and install third-party plugins that extend EduMentor's functionality safely." />;
