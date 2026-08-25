import React, { createContext, useContext, useState, useEffect } from 'react';
import { analyticsApi } from '../services/analyticsApi';

const AnalyticsContext = createContext(null);

export const AnalyticsProvider = ({ children }) => {
  const [dashboard, setDashboard] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [studyTime, setStudyTime] = useState([]);
  const [quizHistory, setQuizHistory] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [dashRes, subRes, timeRes, quizRes, recRes] = await Promise.all([
        analyticsApi.getDashboardSummary(),
        analyticsApi.getSubjectAnalytics(),
        analyticsApi.getStudyTimeAnalytics(),
        analyticsApi.getQuizHistory(),
        analyticsApi.getRecommendations()
      ]);

      setDashboard(dashRes.data.data);
      setSubjects(subRes.data.data);
      setStudyTime(timeRes.data.data);
      setQuizHistory(quizRes.data.data);
      setRecommendations(recRes.data.data);
    } catch (error) {
      console.error('Failed to fetch analytics', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  return (
    <AnalyticsContext.Provider value={{ dashboard, subjects, studyTime, quizHistory, recommendations, loading, refreshData: fetchAllData }}>
      {children}
    </AnalyticsContext.Provider>
  );
};

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) throw new Error('useAnalytics must be used within AnalyticsProvider');
  return context;
};
