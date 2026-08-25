import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from "../services/apiClient";

const AnalyticsPlatformContext = createContext(null);

export const useAnalyticsPlatform = () => {
  const context = useContext(AnalyticsPlatformContext);
  if (!context) throw new Error('useAnalyticsPlatform must be used within AnalyticsPlatformProvider');
  return context;
};

export const AnalyticsPlatformProvider = ({ children }) => {
  const [metrics, setMetrics] = useState([]);
  const [events, setEvents] = useState([]);
  const [reports, setReports] = useState([]);
  const [dashboardLayout, setDashboardLayout] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMetrics = useCallback(async () => {
    try {
      const res = await api.get('/analytics/metrics');
      setMetrics(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await api.get('/analytics/events');
      setEvents(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchReports = useCallback(async () => {
    try {
      const res = await api.get('/analytics/available-reports');
      setReports(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const runReport = async (reportId) => {
    try {
      const res = await api.post('/analytics/run-report', { reportId });
      alert('Report queued successfully. File URL will be generated soon.');
      return res.data.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const fetchDashboardLayout = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/analytics/dashboard-layout');
      setDashboardLayout(res.data.data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);
  
  const updateDashboardLayout = async (widgets) => {
    try {
      const res = await api.put('/analytics/dashboard-layout', { widgets });
      setDashboardLayout(res.data.data);
    } catch (err) { setError(err.message); throw err; }
  };

  const value = {
    metrics, events, reports, dashboardLayout, loading, error,
    fetchMetrics, fetchEvents, fetchReports, runReport,
    fetchDashboardLayout, updateDashboardLayout
  };

  return <AnalyticsPlatformContext.Provider value={value}>{children}</AnalyticsPlatformContext.Provider>;
};
