import React from 'react';
import { useSecurity } from '../../context/SecurityContext';
import ActivityTimeline from '../../components/Security/ActivityTimeline';
import SessionCard from '../../components/Security/SessionCard';
import DeviceCard from '../../components/Security/DeviceCard';
import TwoFactorSetup from '../../components/Security/TwoFactorSetup';

const AccountSecurity = () => {
  const { sessions, devices, activities, terminateSession, removeDevice, loading } = useSecurity();

  if (loading) return <div className="p-8 text-center text-gray-500">Loading security data...</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-12">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Account Security</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">Manage your active sessions, trusted devices, and security settings.</p>

        <TwoFactorSetup />
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Active Sessions</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {sessions.map((session, i) => (
            <SessionCard 
              key={session._id} 
              session={session} 
              isCurrent={i === 0} 
              onTerminate={terminateSession} 
            />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Trusted Devices</h2>
        <div className="space-y-4">
          {devices.map(device => (
            <DeviceCard key={device._id} device={device} onRemove={removeDevice} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recent Activity</h2>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
          <ActivityTimeline activities={activities} />
        </div>
      </div>
    </div>
  );
};

export default AccountSecurity;
