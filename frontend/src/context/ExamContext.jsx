import React, { createContext, useContext, useState, useCallback } from 'react';
import api from '../services/apiClient';

const ExamContext = createContext(null);

export const useExam = () => {
  const context = useContext(ExamContext);
  if (!context) throw new Error('useExam must be used within ExamProvider');
  return context;
};

export const ExamProvider = ({ children }) => {
  const [questions, setQuestions] = useState([]);
  const [exams, setExams] = useState([]);
  const [currentAttempt, setCurrentAttempt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchQuestions = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/questions', { params: filters });
      const payload = res?.data?.data ?? [];
      setQuestions(Array.isArray(payload) ? payload : payload.questions || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching questions');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchExams = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/exams', { params: filters });
      const payload = res?.data?.data ?? [];
      setExams(Array.isArray(payload) ? payload : payload.exams || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching exams');
    } finally {
      setLoading(false);
    }
  }, []);

  const generateAIQuestions = async (criteria) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/questions/ai-generate', criteria);
      const list = Array.isArray(res?.data?.data) ? res.data.data : [];
      setQuestions((prev) => [...list, ...prev]);
      return list;
    } catch (err) {
      setError(err.response?.data?.message || 'Error generating AI questions');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const startExam = async (examId) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post(`/exams/${examId}/start`);
      const data = res?.data?.data ?? {};
      setCurrentAttempt(data.attempt || data);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Error starting exam');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const submitExam = async (examId, attemptId, answers) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post(`/exams/${examId}/submit`, { attemptId, answers });
      setCurrentAttempt(null);
      return res?.data?.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Error submitting exam');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    questions,
    exams,
    currentAttempt,
    loading,
    error,
    fetchQuestions,
    fetchExams,
    generateAIQuestions,
    startExam,
    submitExam,
  };

  return <ExamContext.Provider value={value}>{children}</ExamContext.Provider>;
};
