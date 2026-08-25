import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";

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
  const [alerts, setAlerts] = useState([]);
  const [errorLogs, setErrorLogs] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await api.get('/ops/health');
      setHealth(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchStatuses = useCallback(async () => {
    try {
      const res = await api.get('/ops/status');
      setStatuses(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchMetrics = useCallback(async () => {
    try {
      const res = await api.get('/ops/metrics');
      setMetrics(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/ops/incidents');
      setIncidents(res.data.data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const createIncident = async (data) => {
    try {
      const res = await api.post('/ops/incidents', data);
      setIncidents([res.data.data, ...incidents]);
      return res.data.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const fetchErrorLogs = useCallback(async () => {
    try {
      const res = await api.get('/ops/logs');
      setErrorLogs(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const runBackup = async (type) => {
    try {
      const res = await api.post('/ops/backups', { type });
      alert(`Backup job for ${type} triggered successfully.`);
      return res.data.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const value = {
    health, statuses, metrics, incidents, alerts, errorLogs, loading, error,
    fetchHealth, fetchStatuses, fetchMetrics, fetchIncidents, createIncident,
    fetchErrorLogs, runBackup
  };

  return <OperationsContext.Provider value={value}>{children}</OperationsContext.Provider>;
};
