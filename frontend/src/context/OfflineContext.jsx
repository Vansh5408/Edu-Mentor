import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { indexedDBService } from '../services/indexedDB';
import { offlineService } from '../services/offlineService';

const OfflineContext = createContext();

export const OfflineProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [downloads, setDownloads] = useState([]);
  const [storage, setStorage] = useState({ usage: 0, quota: 0 });
  const [syncStatus, setSyncStatus] = useState('idle'); 
  const [downloadProgress, setDownloadProgress] = useState({});

  const refreshDownloads = useCallback(async () => {
    try {
      const dbDownloads = await indexedDBService.getAllDownloads();
      setDownloads(Array.isArray(dbDownloads) ? dbDownloads : []);
    } catch {
      setDownloads([]);
    }
  }, []);

  const refreshStorage = useCallback(async () => {
    try {
      const st = await indexedDBService.getStorageUsage();
      setStorage(st || { usage: 0, quota: 0 });
    } catch {
      setStorage({ usage: 0, quota: 0 });
    }
  }, []);

  const triggerSync = useCallback(async () => {
    if (!navigator.onLine) return;
    setSyncStatus('syncing');
    try {
      await offlineService.syncWithServer();
      setSyncStatus('idle');
    } catch (err) {
      console.error(err);
      setSyncStatus('error');
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerSync();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    refreshDownloads();
    refreshStorage();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [refreshDownloads, refreshStorage, triggerSync]);

  const downloadContent = async (contentIds) => {
    try {
      const manifestResponse = await offlineService.requestDownload(contentIds);
      if (manifestResponse.success) {
        const manifest = manifestResponse.data;
        for (const item of manifest) {
          await offlineService.performDownload(item, (id, progress) => {
            setDownloadProgress(prev => ({ ...prev, [id]: progress }));
          });
        }
        refreshDownloads();
        refreshStorage();
      }
    } catch (error) {
      console.error('Failed to initiate download', error);
      throw error;
    }
  };

  const deleteDownload = async (contentId) => {
    await indexedDBService.deleteContent(contentId);
    refreshDownloads();
    refreshStorage();
  };

  return (
    <OfflineContext.Provider value={{
      isOnline,
      downloads,
      downloadProgress,
      storage,
      syncStatus,
      triggerSync,
      downloadContent,
      deleteDownload,
      refreshDownloads
    }}>
      {children}
    </OfflineContext.Provider>
  );
};

export const useOffline = () => useContext(OfflineContext);
