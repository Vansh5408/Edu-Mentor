import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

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
      setOrganizations(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch organizations')); }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const res = await api.get('/iam/roles');
      setRoles(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch roles')); }
  }, []);

  const fetchPermissions = useCallback(async () => {
    try {
      const res = await api.get('/iam/permissions');
      setPermissions(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch permissions')); }
  }, []);

  const fetchAuditLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/iam/audit');
      setAuditLogs(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch audit logs')); }
    finally { setLoading(false); }
  }, []);

  const createRole = async (roleData) => {
    setLoading(true);
    try {
      await api.post('/iam/roles', roleData);
      await fetchRoles();
    } catch (err) { setError(extractApiError(err, 'Failed to create role')); throw err; }
    finally { setLoading(false); }
  };

  const createPermission = async (permissionData) => {
    setLoading(true);
    try {
      await api.post('/iam/permissions', permissionData);
      await fetchPermissions();
    } catch (err) { setError(extractApiError(err, 'Failed to create permission')); throw err; }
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
