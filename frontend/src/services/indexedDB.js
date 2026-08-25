import { openDB } from 'idb';

const DB_NAME = 'edumentor-offline-db';
const DB_VERSION = 1;

export const initDB = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      
      if (!db.objectStoreNames.contains('content')) {
        db.createObjectStore('content', { keyPath: 'contentId' });
      }
      
      if (!db.objectStoreNames.contains('files')) {
        db.createObjectStore('files', { keyPath: 'contentId' });
      }
      
      if (!db.objectStoreNames.contains('downloads')) {
        db.createObjectStore('downloads', { keyPath: 'contentId' });
      }
      
      if (!db.objectStoreNames.contains('syncQueue')) {
        const syncStore = db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
        syncStore.createIndex('status', 'status');
      }
    },
  });
};

export const indexedDBService = {
  async saveContentMeta(content) {
    const db = await initDB();
    await db.put('content', content);
  },

  async getContentMeta(contentId) {
    const db = await initDB();
    return db.get('content', contentId);
  },

  async getAllContentMeta() {
    const db = await initDB();
    return db.getAll('content');
  },

  async saveFile(contentId, blob) {
    const db = await initDB();
    await db.put('files', { contentId, blob });
  },

  async getFile(contentId) {
    const db = await initDB();
    const result = await db.get('files', contentId);
    return result ? result.blob : null;
  },

  async deleteContent(contentId) {
    const db = await initDB();
    await db.delete('content', contentId);
    await db.delete('files', contentId);
    await db.delete('downloads', contentId);
  },

  async updateDownloadStatus(contentId, status, progress = 0) {
    const db = await initDB();
    await db.put('downloads', { contentId, status, progress, updatedAt: Date.now() });
  },

  async getDownloadStatus(contentId) {
    const db = await initDB();
    return db.get('downloads', contentId);
  },

  async getAllDownloads() {
    const db = await initDB();
    return db.getAll('downloads');
  },

  
  async addToSyncQueue(type, payload) {
    const db = await initDB();
    const item = {
      type,
      payload,
      status: 'pending',
      timestamp: new Date().toISOString()
    };
    return db.add('syncQueue', item);
  },

  async getPendingSyncItems() {
    const db = await initDB();
    const tx = db.transaction('syncQueue', 'readonly');
    const index = tx.store.index('status');
    return index.getAll('pending');
  },

  async markSyncItemsCompleted(ids) {
    const db = await initDB();
    const tx = db.transaction('syncQueue', 'readwrite');
    for (const id of ids) {
      const item = await tx.store.get(id);
      if (item) {
        item.status = 'completed';
        item.syncedAt = new Date().toISOString();
        await tx.store.put(item);
      }
    }
    await tx.done;
  },

  async getStorageUsage() {
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      return {
        usage: estimate.usage || 0,
        quota: estimate.quota || 0,
      };
    }
    return { usage: 0, quota: 0 };
  }
};
