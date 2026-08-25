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
      const res = await api.get('/api/v1/monitoring/dashboard');
      setDashboardData(res.data.data);
    } catch (err) { console.error('Failed to fetch dashboard', err); }
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchDashboard(),
        api.get('/api/v1/monitoring/services').then(res => setServices(res.data.data)),
        api.get('/api/v1/monitoring/errors').then(res => setErrors(res.data.data)),
        api.get('/api/v1/monitoring/performance').then(res => setPerformance(res.data.data)),
        api.get('/api/v1/monitoring/alerts').then(res => setAlerts(res.data.data)),
        api.get('/api/v1/monitoring/incidents').then(res => setIncidents(res.data.data)),
        api.get('/api/v1/monitoring/business').then(res => setBusinessData(res.data.data)),
        api.get('/api/v1/monitoring/ai').then(res => setAiData(res.data.data)),
        api.get('/api/v1/monitoring/slas').then(res => setSlaMetrics(res.data.data))
      ]);
    } catch (error) {
      console.error('Failed to load monitoring data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    
    const interval = setInterval(() => {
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
