import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { quizApi } from '../services/quizApi';

const QuizContext = createContext(null);

const normalizeAnswers = (raw) => {
  if (!raw || typeof raw !== 'object') return {};
  const out = {};
  Object.entries(raw).forEach(([qId, val]) => {
    if (Array.isArray(val)) out[qId] = val;
    else if (val !== undefined && val !== null && val !== '') out[qId] = [val];
  });
  return out;
};

const computeRemainingSeconds = (att) => {
  if (!att) return 0;
  if (typeof att.remainingTime === 'number' && !Number.isNaN(att.remainingTime)) {
    return Math.max(0, Math.floor(att.remainingTime));
  }
  if (att.expiresAt) {
    return Math.max(0, Math.floor((new Date(att.expiresAt).getTime() - Date.now()) / 1000));
  }
  if (att.duration) {
    return Math.max(0, Math.floor(Number(att.duration) * 60));
  }
  return 1800;
};

const isAttemptInProgress = (att) => {
  if (!att) return false;
  if (!att.status) return true;
  return String(att.status).toLowerCase().replace(/[\s_-]+/g, '') === 'inprogress';
};

export const QuizProvider = ({ children }) => {
  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedForReview, setMarkedForReview] = useState([]);
  const [visitedQuestions, setVisitedQuestions] = useState([]);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [lastResult, setLastResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [autoSaveError, setAutoSaveError] = useState(null);

  const attemptRef = useRef(null);
  const answersRef = useRef({});
  const markedRef = useRef([]);
  const visitedRef = useRef([]);
  const indexRef = useRef(0);
  const submittingRef = useRef(false);
  const autoSubmittedRef = useRef(false);
  const saveSeqRef = useRef(0);

  useEffect(() => { attemptRef.current = attempt; }, [attempt]);
  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { markedRef.current = markedForReview; }, [markedForReview]);
  useEffect(() => { visitedRef.current = visitedQuestions; }, [visitedQuestions]);
  useEffect(() => { indexRef.current = currentQuestionIndex; }, [currentQuestionIndex]);

  const hydrateState = useCallback((att, qList) => {
    const safeQuestions = Array.isArray(qList) ? qList : [];
    const safeIndex = Math.min(Math.max(0, att?.currentQuestionIndex || 0), Math.max(0, safeQuestions.length - 1));
    const initialVisited = Array.isArray(att?.visitedQuestions) ? [...att.visitedQuestions] : [];
    const firstQId = safeQuestions[safeIndex]?._id || safeQuestions[safeIndex]?.id;
    if (firstQId && !initialVisited.includes(firstQId)) {
      initialVisited.push(firstQId);
    }

    const normalized = normalizeAnswers(att?.answers);
    const safeMarked = Array.isArray(att?.markedForReview) ? att.markedForReview : [];

    attemptRef.current = att;
    answersRef.current = normalized;
    markedRef.current = safeMarked;
    visitedRef.current = initialVisited;
    indexRef.current = safeIndex;
    autoSubmittedRef.current = false;

    setAttempt(att);
    setQuestions(safeQuestions);
    setCurrentQuestionIndex(safeIndex);
    setAnswers(normalized);
    setMarkedForReview(safeMarked);
    setVisitedQuestions(initialVisited);
    setTimeRemaining(computeRemainingSeconds(att));
    setLastResult(null);
    setError(null);
    setAutoSaveError(null);

    if (att?._id) {
      sessionStorage.setItem('edumentor_active_attempt_id', att._id);
    }
  }, []);

  const syncProgress = useCallback(async (override = {}) => {
    const att = attemptRef.current;
    if (!att?._id || !isAttemptInProgress(att)) return;

    const seq = ++saveSeqRef.current;
    const payload = {
      currentQuestionIndex: override.currentQuestionIndex ?? indexRef.current,
      answers: override.answers ?? answersRef.current,
      markedForReview: override.markedForReview ?? markedRef.current,
      visitedQuestions: override.visitedQuestions ?? visitedRef.current,
    };

    try {
      await quizApi.saveAttemptProgress(att._id, payload);
      if (seq === saveSeqRef.current) setAutoSaveError(null);
    } catch (primaryErr) {
      if (att.quizRef) {
        try {
          await quizApi.autoSave(att.quizRef, payload);
          if (seq === saveSeqRef.current) setAutoSaveError(null);
          return;
        } catch (fallbackErr) {
          console.error('Auto-save failed', fallbackErr);
          if (seq === saveSeqRef.current) {
            setAutoSaveError(
              fallbackErr?.response?.data?.message || 'Progress auto-save failed. Check your connection.'
            );
          }
          return;
        }
      }
      console.error('Auto-save failed', primaryErr);
      if (seq === saveSeqRef.current) {
        setAutoSaveError(
          primaryErr?.response?.data?.message || 'Progress auto-save failed. Check your connection.'
        );
      }
    }
  }, []);

  const submitQuiz = useCallback(async (isAuto = false) => {
    const att = attemptRef.current;
    if (!att || submittingRef.current) return null;

    submittingRef.current = true;
    setSubmitting(true);
    setError(null);

    try {
      const payload = { answers: answersRef.current, autoSubmitted: isAuto };
      let res;
      if (att._id) {
        res = await quizApi.submitAttempt(att._id, payload);
      } else if (att.quizRef) {
        res = await quizApi.submitQuiz(att.quizRef, payload);
      }
      const result = res?.data?.data ?? null;
      setLastResult(result);
      setAttempt((prev) => (prev ? { ...prev, status: isAuto ? 'Auto-Submitted' : 'Submitted' } : prev));
      sessionStorage.removeItem('edumentor_active_attempt_id');
      return result;
    } catch (err) {
      if (isAuto) {
        autoSubmittedRef.current = false;
      }
      setError(err.response?.data?.message || 'Failed to submit test.');
      throw err;
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, []);

  // Countdown timer (pure updater, no side effects)
  const timerActive = Boolean(attempt && isAttemptInProgress(attempt) && timeRemaining > 0);
  useEffect(() => {
    if (!timerActive) return undefined;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [timerActive]);

  // Auto-submit cleanly outside state updater when timer hits 0
  useEffect(() => {
    if (!attempt || !isAttemptInProgress(attempt) || timeRemaining !== 0) return;
    if (autoSubmittedRef.current || submittingRef.current) return;

    autoSubmittedRef.current = true;
    submitQuiz(true).catch((e) => console.error('Auto-submit failed', e));
  }, [attempt, timeRemaining, submitQuiz]);

  const startDynamicAttempt = useCallback(async (config) => {
    setLoading(true);
    setError(null);
    try {
      const res = await quizApi.startDynamicTest(config);
      const data = res?.data?.data ?? {};
      const att = data.attempt || data;
      const qList = data.questions || att.questions || [];
      hydrateState(att, qList);
      return { attempt: att, questions: qList, meta: data };
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to generate test with selected filters.';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [hydrateState]);

  const startAttempt = useCallback(async (quizId) => {
    setLoading(true);
    setError(null);
    try {
      const res = await quizApi.startQuiz(quizId);
      const data = res?.data?.data ?? {};
      let qList = data.questions;
      const att = data.attempt || data;

      if (!Array.isArray(qList) || qList.length === 0) {
        const qRes = await quizApi.getQuizQuestions(quizId);
        qList = qRes?.data?.data ?? [];
      }

      hydrateState({ ...att, quizRef: att.quizRef || quizId }, qList);
      return { attempt: { ...att, quizRef: att.quizRef || quizId }, questions: qList };
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to start quiz.';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [hydrateState]);

  const loadAttempt = useCallback(async (attemptId) => {
    if (!attemptId) return null;
    setLoading(true);
    setError(null);
    try {
      const res = await quizApi.getAttemptById(attemptId);
      const data = res?.data?.data ?? {};
      const att = data.attempt || data;
      const qList = data.questions || [];
      hydrateState(att, qList);
      return { attempt: att, questions: qList };
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load test attempt.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [hydrateState]);

  const selectAnswer = useCallback((questionId, optionId, isMulti = false) => {
    const current = answersRef.current[questionId] || [];
    const next = isMulti
      ? current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId]
      : [optionId];
    const updated = { ...answersRef.current, [questionId]: next };
    answersRef.current = updated;
    setAnswers(updated);
    syncProgress({ answers: updated });
  }, [syncProgress]);

  const clearResponse = useCallback((questionId) => {
    const updated = { ...answersRef.current };
    delete updated[questionId];
    answersRef.current = updated;
    setAnswers(updated);
    syncProgress({ answers: updated });
  }, [syncProgress]);

  const toggleReviewMark = useCallback((questionId) => {
    const prev = markedRef.current;
    const updated = prev.includes(questionId)
      ? prev.filter((id) => id !== questionId)
      : [...prev, questionId];
    markedRef.current = updated;
    setMarkedForReview(updated);
    syncProgress({ markedForReview: updated });
  }, [syncProgress]);

  const goToQuestion = useCallback((index) => {
    const qList = questions;
    if (index < 0 || index >= qList.length) return;
    const qId = qList[index]?._id || qList[index]?.id;
    const prev = visitedRef.current;
    const updated = qId && !prev.includes(qId) ? [...prev, qId] : prev;
    visitedRef.current = updated;
    indexRef.current = index;
    setVisitedQuestions(updated);
    setCurrentQuestionIndex(index);
    syncProgress({ currentQuestionIndex: index, visitedQuestions: updated });
  }, [questions, syncProgress]);

  const resetQuizState = useCallback(() => {
    attemptRef.current = null;
    answersRef.current = {};
    markedRef.current = [];
    visitedRef.current = [];
    indexRef.current = 0;
    autoSubmittedRef.current = false;
    setAttempt(null);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setMarkedForReview([]);
    setVisitedQuestions([]);
    setTimeRemaining(0);
    setError(null);
    setAutoSaveError(null);
  }, []);

  return (
    <QuizContext.Provider
      value={{
        attempt,
        questions,
        currentQuestionIndex,
        answers,
        markedForReview,
        visitedQuestions,
        timeRemaining,
        lastResult,
        loading,
        submitting,
        error,
        autoSaveError,
        startDynamicAttempt,
        startAttempt,
        loadAttempt,
        selectAnswer,
        clearResponse,
        toggleReviewMark,
        goToQuestion,
        submitQuiz,
        resetQuizState,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
};

export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (!context) throw new Error('useQuiz must be used within QuizProvider');
  return context;
};
