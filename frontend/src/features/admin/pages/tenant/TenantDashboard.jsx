import React from 'react';
import { useTenant } from '../../../../context/TenantContext';

const TenantDashboard = () => {
  const { tenant, settings, subscription, loading } = useTenant();

  if (loading) return <div>Loading...</div>;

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
            <p><span className="font-semibold">Expires:</span> {subscription?.expiryDate ? new Date(subscription.expiryDate).toLocaleDateString() : 'N/A'}</p>
          </div>
        </div>

        {}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h2 className="text-xl font-bold mb-4">Current Usage</h2>
          <div className="space-y-2">
            <p><span className="font-semibold">Students:</span> 120 / {subscription?.usageLimits?.students || '∞'}</p>
            <p><span className="font-semibold">Storage:</span> 1.2GB / {subscription?.usageLimits?.storageGB || '5'}GB</p>
            <p><span className="font-semibold">Courses:</span> 4 / {subscription?.usageLimits?.courses || '∞'}</p>
          </div>
        </div>

        {}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
           <h2 className="text-xl font-bold mb-4">Quick Links</h2>
           <ul className="space-y-2 text-blue-600">
               <li><a href="/admin/tenant/settings">Brand Settings</a></li>
               <li><a href="/admin/tenant/theme">Theme Customization</a></li>
               <li><a href="/admin/tenant/domain">Custom Domains</a></li>
           </ul>
        </div>
      </div>
    </div>
  );
};

export default TenantDashboard;
