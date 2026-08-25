import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";

const IAMContext = createContext(null);

export const useIAM = () => {
  const context = useContext(IAMContext);
  if (!context) throw new Error('useIAM must be used within IAMProvider');
  return context;
};

export const IAMProvider = ({ children }) => {
  const [organizations, setOrganizations] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchOrganizations = useCallback(async () => {
    try {
      const res = await api.get('/iam/organizations');
      setOrganizations(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const res = await api.get('/iam/roles');
      setRoles(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchPermissions = useCallback(async () => {
    try {
      const res = await api.get('/iam/permissions');
      setPermissions(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchAuditLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/iam/audit');
      setAuditLogs(res.data.data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const createRole = async (roleData) => {
    setLoading(true);
    try {
      await api.post('/iam/roles', roleData);
      await fetchRoles();
    } catch (err) { setError(err.message); throw err; }
    finally { setLoading(false); }
  };

  const createPermission = async (permissionData) => {
    setLoading(true);
    try {
      await api.post('/iam/permissions', permissionData);
      await fetchPermissions();
    } catch (err) { setError(err.message); throw err; }
    finally { setLoading(false); }
  };

  const value = {
    organizations, roles, permissions, auditLogs,
    loading, error,
    fetchOrganizations, fetchRoles, fetchPermissions, fetchAuditLogs,
    createRole, createPermission
  };

  return <IAMContext.Provider value={value}>{children}</IAMContext.Provider>;
};
