import api from './api';


export const registerForPushNotificationsAsync = async () => {
    try {
        
        
        
        
        const pushToken = 'mock_device_token_xyz123';
        
        
        await api.post('/mobile/register-device', {
            deviceId: 'unique_device_uuid',
            deviceModel: 'iPhone 14 Pro',
            osVersion: 'iOS 16.4',
            appVersion: '1.2.0',
            pushToken
        });
        
        console.log('[Push] Device registered successfully');
    } catch (error) {
        console.error('[Push] Failed to register device', error);
    }
};
