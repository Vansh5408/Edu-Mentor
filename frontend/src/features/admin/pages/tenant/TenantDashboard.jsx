import React from 'react';
import { Link } from 'react-router-dom';
import { useTenant } from '../../../../context/TenantContext';

const formatDate = (value) => {
  if (!value) return 'N/A';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? 'N/A' : d.toLocaleDateString();
};

const TenantDashboard = () => {
  const { tenant, subscription, loading } = useTenant();

  if (loading) return <div className="p-6">Loading...</div>;

  const usage = subscription?.currentUsage ?? subscription?.usage ?? tenant?.usage ?? {};
  const studentUsage = usage.students ?? '—';
  const storageUsage = usage.storageGB !== undefined ? `${usage.storageGB}GB` : '—';
  const courseUsage = usage.courses ?? '—';

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-2">Tenant Dashboard: {tenant?.displayName || 'Unknown'}</h1>
      <p className="text-gray-500 mb-6">Manage your organization's configuration and limits.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h2 className="text-xl font-bold mb-4">Subscription</h2>
          <div className="space-y-2">
            <p><span className="font-semibold">Plan:</span> {subscription?.plan || 'N/A'}</p>
            <p><span className="font-semibold">Status:</span> {tenant?.status || 'N/A'}</p>
            <p><span className="font-semibold">Expires:</span> {formatDate(subscription?.expiryDate)}</p>
          </div>
        </div>

        {}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h2 className="text-xl font-bold mb-4">Current Usage</h2>
          <div className="space-y-2">
            <p><span className="font-semibold">Students:</span> {studentUsage} / {subscription?.usageLimits?.students ?? '∞'}</p>
            <p><span className="font-semibold">Storage:</span> {storageUsage} / {subscription?.usageLimits?.storageGB ?? '5'}GB</p>
            <p><span className="font-semibold">Courses:</span> {courseUsage} / {subscription?.usageLimits?.courses ?? '∞'}</p>
          </div>
        </div>

        {}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
           <h2 className="text-xl font-bold mb-4">Quick Links</h2>
           <ul className="space-y-2 text-blue-600">
               <li><Link to="/admin/tenant/settings" className="hover:underline">Brand Settings</Link></li>
               <li><Link to="/admin/tenant/theme" className="hover:underline">Theme Customization</Link></li>
               <li><Link to="/admin/tenant/domain" className="hover:underline">Custom Domains</Link></li>
           </ul>
        </div>
      </div>
    </div>
  );
};

export default TenantDashboard;
