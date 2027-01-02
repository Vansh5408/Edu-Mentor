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
        api.get('/disaster/backups'),
        api.get('/disaster/snapshots'),
        api.get('/disaster/policies'),
        api.get('/disaster/recovery-plan'),
        api.get('/disaster/health'),
        api.get('/disaster/audit')
      ]);

      setBackups(Array.isArray(backupsRes?.data?.data) ? backupsRes.data.data : []);
      setSnapshots(Array.isArray(snapshotsRes?.data?.data) ? snapshotsRes.data.data : []);
      setPolicies(Array.isArray(policiesRes?.data?.data) ? policiesRes.data.data : []);
      setPlans(Array.isArray(plansRes?.data?.data) ? plansRes.data.data : []);
      setHealth(healthRes?.data?.data ?? null);
      setAuditLogs(Array.isArray(auditRes?.data?.data) ? auditRes.data.data : []);
    } catch (error) {
      console.error('Failed to load DR data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) {
      setLoading(false);
      return;
    }
    fetchData();

    const interval = setInterval(() => {
      if (!localStorage.getItem('accessToken')) return;
      api.get('/disaster/health').then(res => setHealth(res?.data?.data ?? null)).catch(console.error);
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const triggerBackup = async (type, policyId) => {
    const res = await api.post('/disaster/backup', { type, policyId });
    fetchData(); 
    return res?.data?.data;
  };

  const restoreSnapshot = async (snapshotId) => {
    const res = await api.post('/disaster/restore', { snapshotId });
    return res?.data?.data;
  };

  const runRecoveryTest = async (planId) => {
    const res = await api.post('/disaster/test', { planId });
    return res?.data?.data;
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
