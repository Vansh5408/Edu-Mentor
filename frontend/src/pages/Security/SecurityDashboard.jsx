import React from 'react';
import { useSecurity } from '../../context/SecurityContext';
import ActivityTimeline from '../../components/Security/ActivityTimeline';

const SecurityDashboard = () => {
  const { activities, loading } = useSecurity();

  if (loading) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

  const failedLogins = activities.filter(a => a.activityType === 'Security' && a.description.toLowerCase().includes('fail')).length;

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Security Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400">Overview of platform security and recent events.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Failed Logins (24h)</h3>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{failedLogins}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Active Sessions</h3>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">1,245</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Compliance Requests</h3>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">12</p>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recent Audit Log</h2>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
          <ActivityTimeline activities={activities} />
        </div>
      </div>
    </div>
  );
};

export default SecurityDashboard;
