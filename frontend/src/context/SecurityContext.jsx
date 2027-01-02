import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from "../services/apiClient";
import { useAuth } from "../contexts/AuthContext";
import { extractApiError, hasAllowedRole } from "../utils/roleUtils";

const SecurityContext = createContext();

const SECURITY_ROLES = ['Student', 'Teacher', 'Admin', 'Super Admin', 'Parent', 'Institute Owner'];

export const SecurityProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [devices, setDevices] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchSecurityData = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    if (isAuthenticated && hasAllowedRole(user?.role, SECURITY_ROLES)) {
      fetchSecurityData();
    }
  }, [isAuthenticated, user?.role, fetchSecurityData]);

  const terminateSession = async (id) => {
    try {
      await api.delete(`/security/sessions/${id}`);
      setSessions((prev) => prev.filter((s) => s._id !== id));
    } catch (error) {
      console.error('Failed to terminate session:', error);
    }
  };

  const removeDevice = async (id) => {
    try {
      await api.delete(`/security/devices/${id}`);
      setDevices((prev) => prev.filter((d) => d._id !== id));
    } catch (error) {
      console.error('Failed to remove device:', error);
    }
  };

  const requestDataExport = async () => {
    try {
      await api.post('/security/export');
      return { success: true };
    } catch (error) {
      return { success: false, message: extractApiError(error, 'Export failed') };
    }
  };

  const requestAccountDeletion = async () => {
    try {
      await api.post('/security/delete-account');
      return { success: true };
    } catch (error) {
      return { success: false, message: extractApiError(error, 'Deletion request failed') };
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
