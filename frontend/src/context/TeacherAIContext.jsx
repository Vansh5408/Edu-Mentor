import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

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
      setRubrics(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch rubrics')); }
  }, []);

  const fetchPendingEvaluations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/ai-teacher/evaluations/pending');
      setPendingEvaluations(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch pending evaluations')); }
    finally { setLoading(false); }
  }, []);

  const createRubric = async (rubricData) => {
    setLoading(true);
    try {
      await api.post('/ai-teacher/rubric', rubricData);
      await fetchRubrics();
    } catch (err) { setError(extractApiError(err, 'Failed to create rubric')); throw err; }
    finally { setLoading(false); }
  };

  const evaluateSubmission = async (studentId, assignmentId, rubricId, submissionText) => {
    setLoading(true);
    try {
      await api.post('/ai-teacher/evaluate', { studentId, assignmentId, rubricId, submissionText });
      await fetchPendingEvaluations();
    } catch (err) { setError(extractApiError(err, 'Failed to evaluate submission')); throw err; }
    finally { setLoading(false); }
  };

  const approveEvaluation = async (evaluationId, finalScore, teacherFeedback) => {
    setLoading(true);
    try {
      await api.put(`/ai-teacher/evaluations/${evaluationId}/approve`, { finalScore, teacherFeedback });
      await fetchPendingEvaluations();
    } catch (err) { setError(extractApiError(err, 'Failed to approve evaluation')); throw err; }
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
