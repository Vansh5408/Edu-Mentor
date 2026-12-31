import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { analyticsApi } from '../services/analyticsApi';

const AnalyticsContext = createContext(null);

export const AnalyticsProvider = ({ children }) => {
  const [dashboard, setDashboard] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [studyTime, setStudyTime] = useState([]);
  const [quizHistory, setQuizHistory] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, subRes, timeRes, quizRes, recRes] = await Promise.allSettled([
        analyticsApi.getDashboardSummary(),
        analyticsApi.getSubjectAnalytics(),
        analyticsApi.getStudyTimeAnalytics(),
        analyticsApi.getQuizHistory(),
        analyticsApi.getRecommendations(),
      ]);

      if (dashRes.status === 'fulfilled') {
        setDashboard(dashRes.value?.data?.data ?? null);
      } else {
        setDashboard(null);
      }

      if (subRes.status === 'fulfilled') {
        const list = subRes.value?.data?.data;
        setSubjects(Array.isArray(list) ? list : []);
      }

      if (timeRes.status === 'fulfilled') {
        const list = timeRes.value?.data?.data;
        setStudyTime(Array.isArray(list) ? list : []);
      }

      if (quizRes.status === 'fulfilled') {
        const list = quizRes.value?.data?.data;
        setQuizHistory(Array.isArray(list) ? list : []);
      }

      if (recRes.status === 'fulfilled') {
        const list = recRes.value?.data?.data;
        setRecommendations(Array.isArray(list) ? list : []);
      }

      const allFailed = [dashRes, subRes, timeRes, quizRes, recRes].every((r) => r.status === 'rejected');
      if (allFailed) {
        setError('Unable to load analytics right now. Please try again later.');
      }
    } catch (err) {
      console.error('Failed to fetch analytics', err);
      setError('Unable to load analytics right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  return (
    <AnalyticsContext.Provider
      value={{
        dashboard,
        subjects,
        studyTime,
        quizHistory,
        recommendations,
        loading,
        error,
        refreshData: fetchAllData,
      }}
    >
      {children}
    </AnalyticsContext.Provider>
  );
};

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) throw new Error('useAnalytics must be used within AnalyticsProvider');
  return context;
};
