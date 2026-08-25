import React, { createContext, useContext, useState, useEffect } from 'react';
import { aiopsApi } from '../services/aiopsApi';

const AIOpsContext = createContext();

export const useAIOps = () => useContext(AIOpsContext);

export const AIOpsProvider = ({ children }) => {
  const [dashboardMetrics, setDashboardMetrics] = useState(null);
  const [services, setServices] = useState([]);
  const [usageMetrics, setUsageMetrics] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await aiopsApi.getDashboard();
      setDashboardMetrics(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load AIOps dashboard');
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const res = await aiopsApi.getServices();
      setServices(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsage = async () => {
    try {
      const res = await aiopsApi.getUsageMetrics();
      setUsageMetrics(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEvaluations = async () => {
    try {
      const res = await aiopsApi.getEvaluations();
      setEvaluations(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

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
