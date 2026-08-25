import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";

const TeacherAIContext = createContext(null);

export const useTeacherAI = () => {
  const context = useContext(TeacherAIContext);
  if (!context) throw new Error('useTeacherAI must be used within TeacherAIProvider');
  return context;
};

export const TeacherAIProvider = ({ children }) => {
  const [rubrics, setRubrics] = useState([]);
  const [pendingEvaluations, setPendingEvaluations] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRubrics = useCallback(async () => {
    try {
      const res = await api.get('/ai-teacher/rubric');
      setRubrics(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchPendingEvaluations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/ai-teacher/evaluations/pending');
      setPendingEvaluations(res.data.data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const createRubric = async (rubricData) => {
    setLoading(true);
    try {
      await api.post('/ai-teacher/rubric', rubricData);
      await fetchRubrics();
    } catch (err) { setError(err.message); throw err; }
    finally { setLoading(false); }
  };

  const evaluateSubmission = async (studentId, assignmentId, rubricId, submissionText) => {
    setLoading(true);
    try {
      await api.post('/ai-teacher/evaluate', { studentId, assignmentId, rubricId, submissionText });
      await fetchPendingEvaluations(); 
    } catch (err) { setError(err.message); throw err; }
    finally { setLoading(false); }
  };

  const approveEvaluation = async (evaluationId, finalScore, teacherFeedback) => {
    setLoading(true);
    try {
      await api.put(`/ai-teacher/evaluations/${evaluationId}/approve`, { finalScore, teacherFeedback });
      await fetchPendingEvaluations(); 
    } catch (err) { setError(err.message); throw err; }
    finally { setLoading(false); }
  };

  const value = {
    rubrics, pendingEvaluations,
    loading, error,
    fetchRubrics, fetchPendingEvaluations,
    createRubric, evaluateSubmission, approveEvaluation
  };

  return <TeacherAIContext.Provider value={value}>{children}</TeacherAIContext.Provider>;
};
