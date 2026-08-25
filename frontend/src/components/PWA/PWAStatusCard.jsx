import React, { useState, useEffect } from 'react';
import { FiBell, FiSmartphone, FiCheck, FiX } from 'react-icons/fi';
import api from "../../services/apiClient"; 
import { useOffline } from '../../context/OfflineContext';

const PWAStatusCard = () => {
  const [pushStatus, setPushStatus] = useState(Notification.permission);
  const [isLoading, setIsLoading] = useState(false);
  const { storage } = useOffline();

  const urlBase64ToUint8Array = (base64String) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const handleSubscribePush = async () => {
    setIsLoading(true);
    try {
      const permission = await Notification.requestPermission();
      setPushStatus(permission);

      if (permission === 'granted') {
        const registration = await navigator.serviceWorker.ready;
        
        
        const { data } = await api.get('/pwa/vapid-public-key');
        const applicationServerKey = urlBase64ToUint8Array(data.data.publicKey);

        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey
        });

        
        await api.post('/pwa/subscribe', {
          deviceId: localStorage.getItem('edumentor_device_id') || 'unknown',
          subscription: subscription.toJSON()
        });
        
        alert('Successfully subscribed to notifications!');
      }
    } catch (error) {
      console.error('Push subscription failed:', error);
      alert('Failed to subscribe to push notifications.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
      <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
        <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
          <FiSmartphone className="text-xl" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">App Settings</h3>
          <p className="text-sm text-gray-500">Manage device features and notifications</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium text-gray-900 flex items-center gap-2">
            <FiBell /> Push Notifications
          </h4>
          <p className="text-sm text-gray-500 mt-1">Get updates on assignments and live classes.</p>
        </div>
        
        {pushStatus === 'granted' ? (
          <span className="flex items-center gap-1.5 text-sm font-medium text-green-600 bg-green-50 px-3 py-1.5 rounded-lg border border-green-200">
            <FiCheck /> Enabled
          </span>
        ) : pushStatus === 'denied' ? (
          <span className="flex items-center gap-1.5 text-sm font-medium text-red-600 bg-red-50 px-3 py-1.5 rounded-lg border border-red-200">
            <FiX /> Blocked
          </span>
        ) : (
          <button 
            onClick={handleSubscribePush}
            disabled={isLoading}
            className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Enabling...' : 'Enable Notifications'}
          </button>
        )}
      </div>
      
      <div className="pt-4 border-t border-gray-100">
         <p className="text-xs text-gray-400 text-center">
            PWA Version: {import.meta.env.VITE_APP_VERSION || '1.0.0'}
         </p>
      </div>
    </div>
  );
};

export default PWAStatusCard;
