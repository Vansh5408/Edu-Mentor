import React, { createContext, useContext, useState, useCallback } from 'react';
import * as analyticsAPI from '../services/Analytics/analyticsService';

const AnalyticsContext = createContext();

export const useAnalytics = () => useContext(AnalyticsContext);

export const AnalyticsProvider = ({ children }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStudentAnalytics = useCallback(async (id = 'me') => {
    setLoading(true);
    try {
      const res = await analyticsAPI.getStudentAnalytics(id);
      setData(res.data);
    } catch (err) {
      setError('Failed to load student analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTeacherAnalytics = useCallback(async (id = 'me') => {
    setLoading(true);
    try {
      const res = await analyticsAPI.getTeacherAnalytics(id);
      setData(res.data);
    } catch (err) {
      setError('Failed to load teacher analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPlatformAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await analyticsAPI.getPlatformAnalytics();
      setData(res.data);
    } catch (err) {
      setError('Failed to load platform analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <AnalyticsContext.Provider value={{
      data,
      loading,
      error,
      fetchStudentAnalytics,
      fetchTeacherAnalytics,
      fetchPlatformAnalytics
    }}>
      {children}
    </AnalyticsContext.Provider>
  );
};
