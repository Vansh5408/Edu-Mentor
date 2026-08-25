import React from 'react';
import { useOffline } from '../../context/OfflineContext';
import { indexedDBService } from '../../services/indexedDB';
import { FiHardDrive, FiTrash2, FiAlertTriangle } from 'react-icons/fi';
import StorageIndicator from '../../components/Offline/StorageIndicator';

const StorageManagement = () => {
  const { refreshDownloads, triggerSync } = useOffline();

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear all offline downloads? This will remove all downloaded courses and lessons.')) {
      try {
        const downloads = await indexedDBService.getAllDownloads();
        for (const d of downloads) {
          await indexedDBService.deleteContent(d.contentId);
        }
        await refreshDownloads();
        alert('All offline content has been cleared.');
      } catch (err) {
        console.error(err);
        alert('Failed to clear storage.');
      }
    }
  };

  const handleClearSyncQueue = async () => {
     if (window.confirm('Warning: Clearing the sync queue will permanently delete offline progress that hasn\'t been sent to the server. Continue?')) {
         try {
             
             const db = await indexedDBService.initDB();
             const tx = db.transaction('syncQueue', 'readwrite');
             await tx.store.clear();
             await tx.done;
             alert('Sync queue cleared.');
         } catch(e) {
             console.error(e);
         }
     }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FiHardDrive /> Storage Management
        </h1>
        <p className="text-gray-500 mt-1">Manage your device storage and offline data limits.</p>
      </div>

      <StorageIndicator />

      <div className="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden">
        <div className="p-4 bg-red-50/50 border-b border-red-100 font-semibold text-red-800 flex items-center gap-2">
          <FiAlertTriangle /> Danger Zone
        </div>
        
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-gray-900">Clear All Downloads</h4>
              <p className="text-sm text-gray-500 mt-1">Remove all downloaded courses, videos, and PDFs to free up space.</p>
            </div>
            <button 
              onClick={handleClearAll}
              className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium whitespace-nowrap"
            >
              Clear Storage
            </button>
          </div>

          <div className="w-full h-px bg-gray-100"></div>

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-gray-900">Clear Sync Queue</h4>
              <p className="text-sm text-gray-500 mt-1">Delete pending offline activity. <span className="text-amber-600 font-medium">Unsynced progress will be lost.</span></p>
            </div>
            <button 
              onClick={handleClearSyncQueue}
              className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium whitespace-nowrap"
            >
              Clear Queue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StorageManagement;
