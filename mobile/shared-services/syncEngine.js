import NetInfo from '@react-native-community/netinfo';
import { getOfflineData, saveOfflineData } from './offlineStorage';
import api from './api';

class SyncEngine {
    constructor() {
        this.isSyncing = false;
        
        
        
        
        
        
        
    }

    async flushQueue() {
        if (this.isSyncing) return;
        this.isSyncing = true;

        try {
            const queue = await getOfflineData('sync_queue');
            if (!queue || queue.length === 0) {
                this.isSyncing = false;
                return;
            }

            console.log(`[SyncEngine] Attempting to flush ${queue.length} mutations...`);

            
            const response = await api.post('/mobile/sync', { mutations: queue });

            if (response.data.success) {
                console.log(`[SyncEngine] Successfully synced ${response.data.processedCount} mutations.`);
                
                await saveOfflineData('sync_queue', []);
            }
        } catch (error) {
            console.error('[SyncEngine] Failed to sync data', error);
            
        } finally {
            this.isSyncing = false;
        }
    }
}

export default new SyncEngine();
