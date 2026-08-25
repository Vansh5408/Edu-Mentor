import React, { useEffect, useState } from 'react';
import { useOffline } from '../../context/OfflineContext';
import { indexedDBService } from '../../services/indexedDB';
import { FiRefreshCw, FiCheckCircle, FiClock, FiAlertCircle } from 'react-icons/fi';
import { ConnectionStatus } from '../../components/Offline/SyncStatus';

const SyncCenter = () => {
  const { isOnline, syncStatus, triggerSync } = useOffline();
  const [pendingItems, setPendingItems] = useState([]);

  useEffect(() => {
    loadPendingItems();
    
    
    const interval = setInterval(() => {
      loadPendingItems();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [syncStatus]);

  const loadPendingItems = async () => {
    const items = await indexedDBService.getPendingSyncItems();
    setPendingItems(items || []);
  };

  const getActionName = (type) => {
    const map = {
      'LessonProgress': 'Lesson Progress',
      'QuizAttempt': 'Quiz Result',
      'ActivityLog': 'Activity Log'
    };
    return map[type] || type;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FiRefreshCw className={syncStatus === 'syncing' ? 'animate-spin' : ''} /> Sync Center
          </h1>
          <p className="text-gray-500 mt-1">Manage offline activities waiting to be synchronized.</p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <ConnectionStatus />
          <button
            onClick={triggerSync}
            disabled={!isOnline || syncStatus === 'syncing' || pendingItems.length === 0}
            className="px-4 py-2 bg-primary text-white font-medium rounded-lg disabled:opacity-50 transition-opacity flex items-center gap-2"
          >
            {syncStatus === 'syncing' ? (
              <><FiRefreshCw className="animate-spin" /> Syncing...</>
            ) : (
              <><FiRefreshCw /> Force Sync Now</>
            )}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-100 font-semibold text-gray-700 flex justify-between">
          <span>Pending Sync Queue</span>
          <span className="text-primary bg-primary/10 px-2.5 py-0.5 rounded-full text-sm">
            {pendingItems.length} items
          </span>
        </div>

        {pendingItems.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <FiCheckCircle className="text-5xl mx-auto mb-4 text-green-400 opacity-50" />
            <h3 className="text-lg font-medium text-gray-700">All caught up!</h3>
            <p>There are no pending offline activities to synchronize.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {pendingItems.map(item => (
              <li key={item.id} className="p-4 flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 flex items-center gap-2">
                    {getActionName(item.type)}
                  </h4>
                  <div className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                    <FiClock className="text-gray-400" /> 
                    {new Date(item.timestamp).toLocaleString()}
                  </div>
                </div>
                <div>
                  {item.status === 'failed' || item.status === 'error' ? (
                    <span className="flex items-center gap-1.5 text-sm font-medium text-red-600 bg-red-50 px-3 py-1 rounded-full">
                      <FiAlertCircle /> Sync Failed
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-sm font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                      <FiClock /> Pending
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default SyncCenter;
