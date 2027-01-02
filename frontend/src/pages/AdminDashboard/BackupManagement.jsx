import React, { useState } from 'react';
import { useDisasterRecovery } from '../../context/DisasterRecoveryContext';
import { Database, Folder, Settings, Clock, Plus } from 'lucide-react';

const formatDateTime = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
};

const formatDuration = (started, completed) => {
  if (!started || !completed) return '—';
  const ms = new Date(completed).getTime() - new Date(started).getTime();
  return Number.isFinite(ms) && ms >= 0 ? `${Math.round(ms / 1000)}s` : '—';
};

const BackupManagement = () => {
  const { backups, policies, triggerBackup } = useDisasterRecovery();
  const [isTriggering, setIsTriggering] = useState(false);

  const safeBackups = Array.isArray(backups) ? backups : [];
  const safePolicies = Array.isArray(policies) ? policies : [];

  const handleManualBackup = async (type) => {
    setIsTriggering(true);
    try {
      await triggerBackup(type, null);
      alert(`${type} backup triggered successfully.`);
    } catch (error) {
      alert(error?.response?.data?.message || error?.message || 'Failed to trigger backup.');
    } finally {
      setIsTriggering(false);
    }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'Database': return <Database className="w-5 h-5" />;
      case 'Filesystem': return <Folder className="w-5 h-5" />;
      default: return <Settings className="w-5 h-5" />;
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Backup Management</h1>
          <p className="text-gray-500 mt-2">Configure automated policies and monitor backup jobs.</p>
        </div>
        <div className="flex space-x-3">
          <button 
            disabled={isTriggering}
            onClick={() => handleManualBackup('Database')}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium transition-colors disabled:opacity-50"
          >
            <Database className="w-4 h-4" />
            <span>{isTriggering ? 'Triggering...' : 'Backup DB'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Backup Policies</h2>
          <button
            type="button"
            disabled
            title="Creating backup policies is not yet available"
            className="flex items-center space-x-2 text-sm bg-gray-100 dark:bg-gray-800 text-gray-400 px-3 py-1.5 rounded-lg cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            <span>New Policy</span>
          </button>
        </div>
        
        {safePolicies.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 p-8 text-center rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 text-gray-500">
            No backup policies configured. System is relying on manual backups.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {safePolicies.map((policy, idx) => (
              <div key={policy._id || idx} className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-900 dark:text-white">{policy.name}</h3>
                  <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${policy.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {policy.isActive ? 'Active' : 'Paused'}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-4">{policy.targetType} • {policy.frequency}</p>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 flex items-center"><Clock className="w-4 h-4 mr-1" /> Retain {policy.retentionDays}d</span>
                  <button type="button" disabled title="Editing backup policies is not yet available" className="text-gray-400 font-medium cursor-not-allowed">Edit</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recent Backup Jobs</h2>
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700">
                <th className="p-4 text-sm font-medium text-gray-500">Type</th>
                <th className="p-4 text-sm font-medium text-gray-500">Status</th>
                <th className="p-4 text-sm font-medium text-gray-500">Size</th>
                <th className="p-4 text-sm font-medium text-gray-500">Started</th>
                <th className="p-4 text-sm font-medium text-gray-500">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {safeBackups.slice(0, 10).map((job, idx) => {
                const startTime = job.startedAt || job.createdAt;
                const sizeMb = Number(job.sizeBytes);
                return (
                  <tr key={job._id || idx} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="text-gray-400">{getIcon(job.type)}</div>
                        <span className="font-medium text-gray-900 dark:text-white">{job.type}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                        job.status === 'Completed' ? 'bg-green-100 text-green-700' :
                        job.status === 'Running' ? 'bg-blue-100 text-blue-700 animate-pulse' :
                        job.status === 'Failed' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">
                      {Number.isFinite(sizeMb) && sizeMb > 0 ? `${(sizeMb / 1024 / 1024).toFixed(2)} MB` : '—'}
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">
                      {formatDateTime(startTime)}
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-300">
                      {formatDuration(startTime, job.completedAt)}
                    </td>
                  </tr>
                );
              })}
              {safeBackups.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">No backup history available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BackupManagement;
