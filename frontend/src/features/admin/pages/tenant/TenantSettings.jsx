import React, { useState, useEffect, useRef } from 'react';
import { useTenant } from '../../../../context/TenantContext';
import api from "../../../../services/apiClient";

const TenantSettings = () => {
  const { settings, refreshTenant } = useTenant();
  const [formData, setFormData] = useState({
      brandName: '',
      language: 'en',
      timezone: 'UTC'
  });
  const [status, setStatus] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const timeoutRef = useRef(null);

  useEffect(() => {
      return () => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
      };
  }, []);

  useEffect(() => {
      if (settings) {
          setFormData({
              brandName: settings.brandName || '',
              language: settings.language || 'en',
              timezone: settings.timezone || 'UTC'
          });
      }
  }, [settings]);

  const handleSubmit = async (e) => {
      e.preventDefault();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setErrorMessage('');
      try {
          setStatus('saving');
          await api.put('/tenant/settings', formData);
          await refreshTenant();
          setStatus('saved');
          timeoutRef.current = setTimeout(() => setStatus(''), 3000);
      } catch (err) {
          setStatus('error');
          setErrorMessage(err.response?.data?.message || err.message || 'Failed to save settings.');
      }
  };

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Organization Settings</h1>
      
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow border border-gray-200 space-y-4">
          <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand Name</label>
              <input 
                  type="text" 
                  className="w-full px-4 py-2 border rounded-md"
                  value={formData.brandName}
                  onChange={(e) => setFormData({...formData, brandName: e.target.value})}
              />
          </div>
          <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Default Language</label>
              <select 
                  className="w-full px-4 py-2 border rounded-md"
                  value={formData.language}
                  onChange={(e) => setFormData({...formData, language: e.target.value})}
              >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
              </select>
          </div>
          <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
              <select 
                  className="w-full px-4 py-2 border rounded-md"
                  value={formData.timezone}
                  onChange={(e) => setFormData({...formData, timezone: e.target.value})}
              >
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                  <option value="Asia/Kolkata">IST</option>
              </select>
          </div>

          <button 
              type="submit" 
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
              disabled={status === 'saving'}
          >
              {status === 'saving' ? 'Saving...' : 'Save Settings'}
          </button>
          
          {status === 'saved' && <p className="text-green-600 text-sm mt-2">Settings saved successfully!</p>}
          {status === 'error' && <p className="text-red-600 text-sm mt-2">{errorMessage || 'Failed to save settings.'}</p>}
      </form>
    </div>
  );
};

export default TenantSettings;
