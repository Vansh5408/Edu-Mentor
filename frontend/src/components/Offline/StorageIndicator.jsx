import React from 'react';
import { useOffline } from '../../context/OfflineContext';

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const StorageIndicator = () => {
  const { storage } = useOffline();
  const usage = Number(storage?.usage) || 0;
  const quota = Number(storage?.quota) || 0;
  const usagePercentage = quota > 0 ? (usage / quota) * 100 : 0;

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-semibold text-gray-700">Offline Storage</h3>
        <span className="text-xs text-gray-500">
          {formatBytes(usage)} / {formatBytes(quota)}
        </span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div 
          className="bg-primary h-2.5 rounded-full transition-all duration-500" 
          style={{ width: `${Math.min(usagePercentage, 100)}%` }}
        ></div>
      </div>
    </div>
  );
};

export default StorageIndicator;
