import React, { createContext, useContext, useState, useEffect } from 'react';
import api from "../services/apiClient";

const MonitoringContext = createContext();

export const useMonitoring = () => useContext(MonitoringContext);

export const MonitoringProvider = ({ children }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [services, setServices] = useState([]);
  const [errors, setErrors] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [businessData, setBusinessData] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [slaMetrics, setSlaMetrics] = useState([]);
  
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/monitoring/dashboard');
      setDashboardData(res?.data?.data ?? null);
    } catch (err) { console.error('Failed to fetch dashboard', err); }
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchDashboard(),
        api.get('/monitoring/services').then(res => setServices(Array.isArray(res?.data?.data) ? res.data.data : [])),
        api.get('/monitoring/errors').then(res => setErrors(Array.isArray(res?.data?.data) ? res.data.data : [])),
        api.get('/monitoring/performance').then(res => setPerformance(Array.isArray(res?.data?.data) ? res.data.data : [])),
        api.get('/monitoring/alerts').then(res => setAlerts(Array.isArray(res?.data?.data) ? res.data.data : [])),
        api.get('/monitoring/incidents').then(res => setIncidents(Array.isArray(res?.data?.data) ? res.data.data : [])),
        api.get('/monitoring/business').then(res => setBusinessData(res?.data?.data ?? null)),
        api.get('/monitoring/ai').then(res => setAiData(res?.data?.data ?? null)),
        api.get('/monitoring/slas').then(res => setSlaMetrics(Array.isArray(res?.data?.data) ? res.data.data : []))
      ]);
    } catch (error) {
      console.error('Failed to load monitoring data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) {
      setLoading(false);
      return;
    }
    fetchAllData();

    const interval = setInterval(() => {
      if (!localStorage.getItem('accessToken')) return;
      fetchDashboard();
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <MonitoringContext.Provider value={{
      dashboardData, services, errors, performance, alerts, incidents, 
      businessData, aiData, slaMetrics, loading, refreshData: fetchAllData
    }}>
      {children}
    </MonitoringContext.Provider>
  );
};
