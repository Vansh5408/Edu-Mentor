import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";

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
    try {
      const res = await api.get('/questions', { params: filters });
      setQuestions(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching questions');
    } finally {
      setLoading(false);
    }
  }, []);

  const generateAIQuestions = async (criteria) => {
    setLoading(true);
    try {
      const res = await api.post('/questions/ai-generate', criteria);
      
      setQuestions(prev => [...res.data.data, ...prev]);
      return res.data.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Error generating AI questions');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const startExam = async (examId) => {
    setLoading(true);
    try {
      const res = await api.post(`/exams/${examId}/start`);
      setCurrentAttempt(res.data.data.attempt);
      return res.data.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Error starting exam');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const submitExam = async (attemptId) => {
    setLoading(true);
    try {
      const res = await api.post(`/exams/${attemptId}/submit`, { attemptId });
      setCurrentAttempt(null);
      return res.data.data;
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
    generateAIQuestions,
    startExam,
    submitExam
  };

  return <ExamContext.Provider value={value}>{children}</ExamContext.Provider>;
};
