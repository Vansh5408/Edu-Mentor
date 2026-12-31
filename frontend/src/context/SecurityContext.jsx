import React, { createContext, useContext, useState, useEffect } from 'react';
import api from "../services/apiClient";
import { useAuth } from "../contexts/AuthContext";

const SecurityContext = createContext();

export const SecurityProvider = ({ children }) => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [devices, setDevices] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchSecurityData();
    }
  }, [user]);

  const fetchSecurityData = async () => {
    setLoading(true);
    try {
      const [sessRes, devRes, actRes] = await Promise.all([
        api.get('/security/sessions'),
        api.get('/security/devices'),
        api.get('/security/activity')
      ]);
      setSessions(Array.isArray(sessRes?.data?.data) ? sessRes.data.data : []);
      setDevices(Array.isArray(devRes?.data?.data) ? devRes.data.data : []);
      setActivities(Array.isArray(actRes?.data?.data) ? actRes.data.data : []);
    } catch (error) {
      console.error('Failed to fetch security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const terminateSession = async (id) => {
    try {
      await api.delete(`/security/sessions/${id}`);
      setSessions(sessions.filter(s => s._id !== id));
    } catch (error) {
      console.error('Failed to terminate session:', error);
    }
  };

  const removeDevice = async (id) => {
    try {
      await api.delete(`/security/devices/${id}`);
      setDevices(devices.filter(d => d._id !== id));
    } catch (error) {
      console.error('Failed to remove device:', error);
    }
  };

  const requestDataExport = async () => {
    try {
      await api.post('/security/export');
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Export failed' };
    }
  };

  const requestAccountDeletion = async () => {
    try {
      await api.post('/security/delete-account');
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Deletion request failed' };
    }
  };

  return (
    <SecurityContext.Provider value={{
      sessions, devices, activities, loading,
      terminateSession, removeDevice,
      requestDataExport, requestAccountDeletion,
      refresh: fetchSecurityData
    }}>
      {children}
    </SecurityContext.Provider>
  );
};

export const useSecurity = () => useContext(SecurityContext);
