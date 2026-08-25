import React from 'react';
import { useOffline } from '../../context/OfflineContext';
import { FiWifi, FiWifiOff, FiRefreshCw, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

export const ConnectionStatus = () => {
  const { isOnline } = useOffline();

  if (isOnline) {
    return (
      <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
        <FiWifi /> <span className="font-medium">Online</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200">
      <FiWifiOff /> <span className="font-medium">Offline Mode</span>
    </div>
  );
};

export const SyncStatus = () => {
  const { syncStatus, triggerSync, isOnline } = useOffline();

  return (
    <div className="flex items-center gap-3">
      {syncStatus === 'syncing' && (
        <span className="flex items-center gap-1.5 text-sm text-blue-600">
          <FiRefreshCw className="animate-spin" /> Syncing...
        </span>
      )}
      
      {syncStatus === 'idle' && (
        <span className="flex items-center gap-1.5 text-sm text-gray-500">
          <FiCheckCircle className="text-green-500" /> Up to date
        </span>
      )}

      {syncStatus === 'error' && (
        <span className="flex items-center gap-1.5 text-sm text-red-500">
          <FiAlertCircle /> Sync failed
        </span>
      )}

      <button 
        onClick={triggerSync}
        disabled={!isOnline || syncStatus === 'syncing'}
        className="text-xs px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded disabled:opacity-50 transition-colors"
      >
        Sync Now
      </button>
    </div>
  );
};
