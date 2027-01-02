import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

const PersonalizationContext = createContext(null);

export const usePersonalization = () => {
  const context = useContext(PersonalizationContext);
  if (!context) throw new Error('usePersonalization must be used within PersonalizationProvider');
  return context;
};

export const PersonalizationProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [gaps, setGaps] = useState([]);
  const [learningPath, setLearningPath] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/personalization/profile');
      setProfile(res?.data?.data ?? null);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch personalization profile')); }
    finally { setLoading(false); }
  }, []);

  const fetchRecommendations = useCallback(async () => {
    try {
      const res = await api.get('/personalization/recommendations');
      setRecommendations(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch recommendations')); }
  }, []);

  const fetchGaps = useCallback(async () => {
    try {
      const res = await api.get('/personalization/gaps');
      setGaps(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch knowledge gaps')); }
  }, []);

  const fetchLearningPath = useCallback(async () => {
    try {
      const res = await api.get('/personalization/path');
      setLearningPath(res?.data?.data ?? null);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch learning path')); }
  }, []);

  const simulateAssessment = async (subject, topic, score) => {
    setLoading(true);
    try {
      await api.post('/personalization/simulate', { subject, topic, score });
      await Promise.all([fetchProfile(), fetchGaps(), fetchRecommendations()]);
    } catch (err) { setError(extractApiError(err, 'Failed to simulate assessment')); throw err; }
    finally { setLoading(false); }
  };

  const generateRevisionPlan = async (examName) => {
    setLoading(true);
    try {
      await api.post('/personalization/revision', { examName });
      await fetchLearningPath();
    } catch (err) { setError(extractApiError(err, 'Failed to generate revision plan')); throw err; }
    finally { setLoading(false); }
  };

  const value = {
    profile, recommendations, gaps, learningPath,
    loading, error,
    fetchProfile, fetchRecommendations, fetchGaps, fetchLearningPath, 
    simulateAssessment, generateRevisionPlan
  };

  return <PersonalizationContext.Provider value={value}>{children}</PersonalizationContext.Provider>;
};
