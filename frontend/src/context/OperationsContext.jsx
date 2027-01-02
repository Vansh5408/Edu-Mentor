import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

const OperationsContext = createContext(null);

export const useOperations = () => {
  const context = useContext(OperationsContext);
  if (!context) throw new Error('useOperations must be used within OperationsProvider');
  return context;
};

export const OperationsProvider = ({ children }) => {
  const [health, setHealth] = useState(null);
  const [statuses, setStatuses] = useState([]);
  const [metrics, setMetrics] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [alerts] = useState([]);
  const [errorLogs, setErrorLogs] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await api.get('/ops/health');
      setHealth(res?.data?.data ?? null);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch health')); }
  }, []);

  const fetchStatuses = useCallback(async () => {
    try {
      const res = await api.get('/ops/status');
      setStatuses(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch service statuses')); }
  }, []);

  const fetchMetrics = useCallback(async () => {
    try {
      const res = await api.get('/ops/metrics');
      setMetrics(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch metrics')); }
  }, []);

  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/ops/incidents');
      setIncidents(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch incidents')); }
    finally { setLoading(false); }
  }, []);

  const createIncident = async (data) => {
    try {
      const res = await api.post('/ops/incidents', data);
      const created = res?.data?.data;
      if (created) setIncidents((prev) => [created, ...prev]);
      return created ?? null;
    } catch (err) { setError(extractApiError(err, 'Failed to create incident')); throw err; }
  };

  const fetchErrorLogs = useCallback(async () => {
    try {
      const res = await api.get('/ops/logs');
      setErrorLogs(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch error logs')); }
  }, []);

  const runBackup = async (type) => {
    try {
      const res = await api.post('/ops/backups', { type });
      return res?.data?.data ?? null;
    } catch (err) { setError(extractApiError(err, 'Failed to trigger backup')); throw err; }
  };

  const value = {
    health, statuses, metrics, incidents, alerts, errorLogs, loading, error,
    fetchHealth, fetchStatuses, fetchMetrics, fetchIncidents, createIncident,
    fetchErrorLogs, runBackup
  };

  return <OperationsContext.Provider value={value}>{children}</OperationsContext.Provider>;
};
