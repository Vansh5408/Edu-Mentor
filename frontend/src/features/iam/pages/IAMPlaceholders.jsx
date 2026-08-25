import React from 'react';

const PlaceholderPage = ({ title, description }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <div className="inline-block p-4 bg-indigo-50 text-indigo-500 rounded-full mb-6">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">{description}</p>
    </div>
);

export const SSOConfiguration = () => <PlaceholderPage title="SSO & Identity Federation" description="Configure Microsoft Entra ID or Google Workspace SAML/OIDC bindings for this organization." />;
export const AccessAudit = () => <PlaceholderPage title="Access Audit Logs" description="Review immutable logs of user logins, permission denials, and role changes." />;
export const PolicyManagement = () => <PlaceholderPage title="Access Policies" description="Define Time-Based or IP-Based access restrictions." />;
export const UserGroupManagement = () => <PlaceholderPage title="User Groups & Provisioning" description="Manage user directories, invite links, and group-based role assignments." />;
