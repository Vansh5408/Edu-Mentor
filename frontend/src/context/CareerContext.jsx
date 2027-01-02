import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

const CareerContext = createContext(null);

export const useCareer = () => {
  const context = useContext(CareerContext);
  if (!context) throw new Error('useCareer must be used within CareerProvider');
  return context;
};

export const CareerProvider = ({ children }) => {
  const [careers, setCareers] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  const [roadmaps, setRoadmaps] = useState([]);
  const [resume, setResume] = useState(null);
  const [colleges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCareers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/career/careers');
      setCareers(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch careers')); }
    finally { setLoading(false); }
  }, []);

  const submitAssessment = async (assessmentData) => {
    setLoading(true);
    try {
      const res = await api.post('/career/career-assessment', assessmentData);
      const payload = res?.data?.data ?? null;
      setRecommendations(payload);
      return payload;
    } catch (err) { setError(extractApiError(err, 'Failed to submit assessment')); throw err; }
    finally { setLoading(false); }
  };

  const fetchRecommendations = useCallback(async () => {
    try {
      const res = await api.get('/career/career-recommendations');
      setRecommendations(res?.data?.data ?? null);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch recommendations')); }
  }, []);

  const fetchRoadmaps = useCallback(async () => {
    try {
      const res = await api.get('/career/career-roadmap');
      setRoadmaps(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch roadmaps')); }
  }, []);

  const fetchResume = useCallback(async () => {
    try {
      const res = await api.get('/career/resume');
      setResume(res?.data?.data ?? null);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch resume')); }
  }, []);

  const updateResume = async (data) => {
    try {
      const res = await api.put('/career/resume', data);
      setResume(res?.data?.data ?? null);
    } catch (err) { setError(extractApiError(err, 'Failed to update resume')); throw err; }
  };

  const value = {
    careers,
    recommendations,
    roadmaps,
    resume,
    colleges,
    loading,
    error,
    fetchCareers,
    submitAssessment,
    fetchRecommendations,
    fetchRoadmaps,
    fetchResume,
    updateResume
  };

  return <CareerContext.Provider value={value}>{children}</CareerContext.Provider>;
};
