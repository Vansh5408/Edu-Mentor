import React, { useState } from 'react';
import { useDisasterRecovery } from '../../context/DisasterRecoveryContext';
import { HardDrive, AlertTriangle, ShieldCheck, Download, Search } from 'lucide-react';

const SnapshotCenter = () => {
  const { snapshots, restoreSnapshot } = useDisasterRecovery();
  const [isRestoring, setIsRestoring] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleRestore = async (snapshotId) => {
    if (!window.confirm('WARNING: Restoring a snapshot will overwrite current data. This action is destructive and will be logged in the Security Audit trail. Are you sure you want to proceed?')) {
      return;
    }
    
    setIsRestoring(true);
    try {
      await restoreSnapshot(snapshotId);
      alert('Restore initiated successfully. Check the Recovery Audit logs for progress.');
    } catch (error) {
      alert(error?.response?.data?.message || error?.message || 'Failed to initiate restore.');
    } finally {
      setIsRestoring(false);
    }
  };

  const safeSnapshots = Array.isArray(snapshots) ? snapshots : [];
  const filteredSnapshots = safeSnapshots.filter((s) => {
    const query = searchTerm.toLowerCase();
    return (
      (s?.name || '').toLowerCase().includes(query) ||
      (s?.type || '').toLowerCase().includes(query)
    );
  });

  const formatSizeMb = (bytes) => {
    const num = Number(bytes);
    return Number.isFinite(num) && num >= 0 ? `${(num / 1024 / 1024).toFixed(2)} MB` : '—';
  };

  const formatDateTime = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-xl">
        <div className="flex items-start">
          <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5 mr-3" />
          <div>
            <h3 className="text-sm font-bold text-orange-800">Critical Operation Zone</h3>
            <p className="text-sm text-orange-700 mt-1">
              Restoring from a snapshot is a destructive operation that replaces current system state with historical data. All restore operations are logged and require administrative privileges.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <HardDrive className="w-8 h-8 mr-3 text-blue-600" />
            Snapshot Center
          </h1>
          <p className="text-gray-500 mt-2">Manage and restore system snapshots securely.</p>
        </div>
        
        <div className="relative w-64">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input 
            type="text"
            placeholder="Search snapshots..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700">
              <th className="p-4 text-sm font-medium text-gray-500">Snapshot Name</th>
              <th className="p-4 text-sm font-medium text-gray-500">Type</th>
              <th className="p-4 text-sm font-medium text-gray-500">Size</th>
              <th className="p-4 text-sm font-medium text-gray-500">Created At</th>
              <th className="p-4 text-sm font-medium text-gray-500">Integrity</th>
              <th className="p-4 text-sm font-medium text-gray-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {filteredSnapshots.map(snapshot => (
              <tr key={snapshot._id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                <td className="p-4">
                  <span className="font-medium text-gray-900 dark:text-white">{snapshot.name}</span>
                </td>
                <td className="p-4">
                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-md">
                    {snapshot.type}
                  </span>
                </td>
                <td className="p-4 text-sm text-gray-600 dark:text-gray-300">
                  {formatSizeMb(snapshot.sizeBytes)}
                </td>
                <td className="p-4 text-sm text-gray-600 dark:text-gray-300">
                  {formatDateTime(snapshot.createdAt)}
                </td>
                <td className="p-4">
                  {snapshot.verified === true || snapshot.integrityStatus === 'Verified' ? (
                    <div className="flex items-center text-green-600 text-sm font-medium">
                      <ShieldCheck className="w-4 h-4 mr-1" />
                      Verified
                    </div>
                  ) : (
                    <span className="text-sm text-gray-500">
                      {snapshot.integrityStatus || 'Unverified'}
                    </span>
                  )}
                </td>
                <td className="p-4 text-right space-x-2">
                  <button
                    type="button"
                    disabled
                    title="Snapshot download is not yet available"
                    className="p-2 text-gray-300 rounded-lg cursor-not-allowed"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleRestore(snapshot._id)}
                    disabled={isRestoring}
                    className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    Restore
                  </button>
                </td>
              </tr>
            ))}
            {filteredSnapshots.length === 0 && (
              <tr>
                <td colSpan="6" className="p-12 text-center text-gray-500">
                  No snapshots found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SnapshotCenter;
