import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { quizApi } from '../services/quizApi';

const QuizContext = createContext(null);

export const QuizProvider = ({ children }) => {
  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({}); 
  const [markedForReview, setMarkedForReview] = useState([]);
  const [visitedQuestions, setVisitedQuestions] = useState([]);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(false);

  
  useEffect(() => {
    if (!attempt || attempt.status !== 'In Progress' || timeRemaining <= 0) return;
    
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleAutoSubmit(); 
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [attempt, timeRemaining]);

  const startAttempt = async (quizId) => {
    setLoading(true);
    try {
      const [attemptRes, questionsRes] = await Promise.all([
        quizApi.startQuiz(quizId),
        quizApi.getQuizQuestions(quizId)
      ]);
      const att = attemptRes.data.data;
      setAttempt(att);
      setQuestions(questionsRes.data.data);
      
      setCurrentQuestionIndex(att.currentQuestionIndex || 0);
      setAnswers(att.answers || {});
      setMarkedForReview(att.markedForReview || []);
      setVisitedQuestions(att.visitedQuestions || []);
      setTimeRemaining(att.remainingTime);
      
      return true;
    } catch (error) {
      console.error(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleAutoSubmit = async () => {
    if(!attempt) return;
    try {
      await quizApi.submitQuiz(attempt.quizRef);
      setAttempt(prev => ({...prev, status: 'Auto-Submitted'}));
    } catch(err) {
      console.error('Failed to auto submit', err);
    }
  };

  const syncProgress = async (newState) => {
    if(!attempt) return;
    try {
      await quizApi.autoSave(attempt.quizRef, {
        currentQuestionIndex: newState.currentQuestionIndex ?? currentQuestionIndex,
        answers: newState.answers ?? answers,
        markedForReview: newState.markedForReview ?? markedForReview,
        visitedQuestions: newState.visitedQuestions ?? visitedQuestions
      });
    } catch(err) {
      console.error('Auto save failed', err);
    }
  };

  const selectAnswer = (questionId, optionId, isMulti = false) => {
    setAnswers(prev => {
      const currentSelection = prev[questionId] || [];
      let newSelection;
      if(isMulti) {
        newSelection = currentSelection.includes(optionId) 
          ? currentSelection.filter(id => id !== optionId) 
          : [...currentSelection, optionId];
      } else {
        newSelection = [optionId];
      }
      const updated = { ...prev, [questionId]: newSelection };
      syncProgress({ answers: updated });
      return updated;
    });
  };

  const toggleReviewMark = (questionId) => {
    setMarkedForReview(prev => {
      const updated = prev.includes(questionId) ? prev.filter(id => id !== questionId) : [...prev, questionId];
      syncProgress({ markedForReview: updated });
      return updated;
    });
  };

  const goToQuestion = (index) => {
    const qId = questions[index]?._id;
    setVisitedQuestions(prev => {
      const updated = prev.includes(qId) ? prev : [...prev, qId];
      syncProgress({ currentQuestionIndex: index, visitedQuestions: updated });
      return updated;
    });
    setCurrentQuestionIndex(index);
  };

  const submitQuiz = async () => {
    if(!attempt) return;
    await quizApi.submitQuiz(attempt.quizRef);
    setAttempt(null); 
  };

  return (
    <QuizContext.Provider value={{
      attempt, questions, currentQuestionIndex, answers, markedForReview, visitedQuestions, timeRemaining, loading,
      startAttempt, selectAnswer, toggleReviewMark, goToQuestion, submitQuiz
    }}>
      {children}
    </QuizContext.Provider>
  );
};

export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (!context) throw new Error('useQuiz must be used within QuizProvider');
  return context;
};
