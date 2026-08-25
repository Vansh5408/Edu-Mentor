import React, { createContext, useContext, useState, useEffect } from 'react';
import api from "../services/apiClient";

const DisasterRecoveryContext = createContext();

export const useDisasterRecovery = () => useContext(DisasterRecoveryContext);

export const DisasterRecoveryProvider = ({ children }) => {
  const [backups, setBackups] = useState([]);
  const [snapshots, setSnapshots] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [plans, setPlans] = useState([]);
  const [health, setHealth] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [
        backupsRes, snapshotsRes, policiesRes, plansRes, healthRes, auditRes
      ] = await Promise.all([
        api.get('/api/v1/disaster/backups'),
        api.get('/api/v1/disaster/snapshots'),
        api.get('/api/v1/disaster/policies'),
        api.get('/api/v1/disaster/recovery-plan'),
        api.get('/api/v1/disaster/health'),
        api.get('/api/v1/disaster/audit')
      ]);

      setBackups(backupsRes.data.data);
      setSnapshots(snapshotsRes.data.data);
      setPolicies(policiesRes.data.data);
      setPlans(plansRes.data.data);
      setHealth(healthRes.data.data);
      setAuditLogs(auditRes.data.data);
    } catch (error) {
      console.error('Failed to load DR data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    
    const interval = setInterval(() => {
      api.get('/api/v1/disaster/health').then(res => setHealth(res.data.data)).catch(console.error);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const triggerBackup = async (type, policyId) => {
    const res = await api.post('/api/v1/disaster/backup', { type, policyId });
    fetchData(); 
    return res.data.data;
  };

  const restoreSnapshot = async (snapshotId) => {
    const res = await api.post('/api/v1/disaster/restore', { snapshotId });
    return res.data.data;
  };

  const runRecoveryTest = async (planId) => {
    const res = await api.post('/api/v1/disaster/test', { planId });
    return res.data.data;
  };

  return (
    <DisasterRecoveryContext.Provider value={{
      backups, snapshots, policies, plans, health, auditLogs, loading,
      triggerBackup, restoreSnapshot, runRecoveryTest, refreshData: fetchData
    }}>
      {children}
    </DisasterRecoveryContext.Provider>
  );
};
