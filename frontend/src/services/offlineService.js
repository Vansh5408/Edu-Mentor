import axios from 'axios';
import { indexedDBService } from './indexedDB';

const API_URL = '/api/v1/offline';
const DEVICE_ID_KEY = 'edumentor_device_id';

const getDeviceId = () => {
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);
  if (!deviceId) {
    deviceId = 'device_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }
  return deviceId;
};

const getDeviceName = () => {
  return navigator.userAgent; 
};

export const offlineService = {
  async getAvailableContent(courseId) {
    const response = await axios.get(`${API_URL}/content`, {
      params: { courseId },
      withCredentials: true
    });
    return response.data;
  },

  async requestDownload(contentIds) {
    const response = await axios.post(`${API_URL}/download`, {
      contentIds,
      deviceId: getDeviceId(),
      deviceName: getDeviceName()
    }, { withCredentials: true });
    
    return response.data;
  },

  async performDownload(manifestItem, onProgress) {
    try {
      await indexedDBService.updateDownloadStatus(manifestItem.contentId, 'downloading', 0);
      
      const response = await axios.get(manifestItem.downloadUrl, {
        responseType: 'blob',
        onDownloadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress && onProgress(manifestItem.contentId, percentCompleted);
          indexedDBService.updateDownloadStatus(manifestItem.contentId, 'downloading', percentCompleted);
        }
      });

      
      await indexedDBService.saveFile(manifestItem.contentId, response.data);
      
      
      await indexedDBService.saveContentMeta(manifestItem);
      
      await indexedDBService.updateDownloadStatus(manifestItem.contentId, 'completed', 100);
      return true;
    } catch (error) {
      console.error('Download failed', error);
      await indexedDBService.updateDownloadStatus(manifestItem.contentId, 'failed', 0);
      throw error;
    }
  },

  async syncWithServer() {
    try {
      if (!navigator.onLine) return { success: false, message: 'Offline' };

      const pendingItems = await indexedDBService.getPendingSyncItems();
      if (pendingItems.length === 0) return { success: true, message: 'Up to date' };

      const response = await axios.post(`${API_URL}/sync`, {
        deviceId: getDeviceId(),
        items: pendingItems,
        lastSyncAt: new Date().toISOString()
      }, { withCredentials: true });

      if (response.data.success) {
        
        const successfulIds = response.data.data.successful;
        await indexedDBService.markSyncItemsCompleted(successfulIds);
        
        
        if (response.data.data.conflicts.length > 0) {
           console.warn('Sync conflicts detected', response.data.data.conflicts);
        }
      }
      return response.data;
    } catch (error) {
      console.error('Sync failed', error);
      return { success: false, error };
    }
  },

  
  async trackOfflineActivity(activityType, details) {
    await indexedDBService.addToSyncQueue('ActivityLog', {
      activityType,
      ...details
    });
    
    
    if (navigator.onLine) {
      this.syncWithServer();
    } else {
      
      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        navigator.serviceWorker.ready.then(registration => {
          registration.sync.register('sync-offline-data');
        }).catch(err => console.log('Background sync registration failed:', err));
      }
    }
  }
};
