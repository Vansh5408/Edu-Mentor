import React, { createContext, useContext, useState, useCallback } from 'react';
import { aiopsApi } from '../services/aiopsApi';
import { extractApiError } from '../utils/roleUtils';

const AIOpsContext = createContext();

export const useAIOps = () => useContext(AIOpsContext);

export const AIOpsProvider = ({ children }) => {
  const [dashboardMetrics, setDashboardMetrics] = useState(null);
  const [services, setServices] = useState([]);
  const [usageMetrics, setUsageMetrics] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await aiopsApi.getDashboard();
      setDashboardMetrics(res?.data ?? null);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load AIOps dashboard'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchServices = useCallback(async () => {
    try {
      const res = await aiopsApi.getServices();
      setServices(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchUsage = useCallback(async () => {
    try {
      const res = await aiopsApi.getUsageMetrics();
      setUsageMetrics(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchEvaluations = useCallback(async () => {
    try {
      const res = await aiopsApi.getEvaluations();
      setEvaluations(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  return (
    <AIOpsContext.Provider value={{
      dashboardMetrics,
      services,
      usageMetrics,
      evaluations,
      loading,
      error,
      fetchDashboard,
      fetchServices,
      fetchUsage,
      fetchEvaluations
    }}>
      {children}
    </AIOpsContext.Provider>
  );
};
