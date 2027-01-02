import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

const HRContext = createContext(null);

export const useHR = () => {
  const context = useContext(HRContext);
  if (!context) throw new Error('useHR must be used within HRProvider');
  return context;
};

export const HRProvider = ({ children }) => {
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/hr/dashboard');
      setDashboardData(res?.data?.data ?? null);
    } catch (err) { setError(extractApiError(err, 'Failed to load HR dashboard')); }
    finally { setLoading(false); }
  }, []);

  const fetchEmployees = useCallback(async () => {
    try {
      const res = await api.get('/hr/employees');
      setEmployees(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch employees')); }
  }, []);

  const fetchLeaves = useCallback(async () => {
    try {
      const res = await api.get('/hr/leave');
      setLeaves(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch leave requests')); }
  }, []);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await api.get('/hr/performance');
      setReviews(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch performance reviews')); }
  }, []);

  const recordAttendance = async (action) => {
    setLoading(true);
    try {
      const res = await api.post('/hr/attendance', { action });
      return res?.data;
    } catch (err) { setError(extractApiError(err, 'Failed to record attendance')); throw err; }
    finally { setLoading(false); }
  };

  const submitLeave = async (leaveData) => {
    setLoading(true);
    try {
      await api.post('/hr/leave', leaveData);
      await fetchLeaves();
    } catch (err) { setError(extractApiError(err, 'Failed to submit leave request')); throw err; }
    finally { setLoading(false); }
  };

  const analyzeBurnout = async (userId) => {
    setLoading(true);
    try {
      const res = await api.post(`/hr/performance/analyze/${userId}`);
      await fetchReviews();
      return res?.data?.data ?? null;
    } catch (err) { setError(extractApiError(err, 'Failed to analyze burnout')); throw err; }
    finally { setLoading(false); }
  };

  const value = {
    employees, leaves, reviews, dashboardData,
    loading, error,
    fetchDashboardData, fetchEmployees, fetchLeaves, fetchReviews,
    recordAttendance, submitLeave, analyzeBurnout
  };

  return <HRContext.Provider value={value}>{children}</HRContext.Provider>;
};
