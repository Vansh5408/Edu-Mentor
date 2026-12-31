import apiClient from '../../../services/apiClient';

export const quizApi = {
  // Curriculum metadata & Question Bank
  getQuestionMeta: (params = {}) => apiClient.get('/questions/meta', { params }),
  searchQuestions: (params = {}) => apiClient.get('/questions', { params }),
  createQuestion: (data) => apiClient.post('/questions', data),
  updateQuestionBankItem: (id, data) => apiClient.put(`/questions/${id}`, data),
  deleteQuestionBankItem: (id) => apiClient.delete(`/questions/${id}`),

  // Dynamic Test Engine
  generateDynamicTest: (config) => apiClient.post('/quizzes/dynamic/generate', config),
  startDynamicTest: (config) => apiClient.post('/quizzes/dynamic/start', config),

  // Attempts lifecycle (works for both dynamic & published quizzes)
  getAttemptHistory: (params = {}) => apiClient.get('/quizzes/attempts/history', { params }),
  getAttemptById: (attemptId) => apiClient.get(`/quizzes/attempts/${attemptId}`),
  saveAttemptProgress: (attemptId, data) => apiClient.put(`/quizzes/attempts/${attemptId}/save`, data),
  submitAttempt: (attemptId, data = {}) => apiClient.post(`/quizzes/attempts/${attemptId}/submit`, data),
  getAttemptResult: (attemptId) => apiClient.get(`/quizzes/attempts/${attemptId}/result`),

  // Published quizzes browsing & legacy quizId lifecycle
  getQuizzes: (params = {}) => apiClient.get('/quizzes', { params }),
  getCourseQuizzes: (courseId) => apiClient.get(`/quizzes/course/${courseId}`),
  getQuizById: (quizId) => apiClient.get(`/quizzes/${quizId}`),
  getQuizQuestions: (quizId) => apiClient.get(`/quizzes/${quizId}/questions`),
  getQuizAnalytics: (quizId) => apiClient.get(`/quizzes/${quizId}/analytics`),

  startQuiz: (quizId) => apiClient.post(`/quizzes/${quizId}/start`),
  autoSave: (quizId, data) => apiClient.put(`/quizzes/${quizId}/save`, data),
  submitQuiz: (quizId, data = {}) => apiClient.post(`/quizzes/${quizId}/submit`, data),
  getQuizResult: (quizId) => apiClient.get(`/quizzes/${quizId}/result`),

  // Teacher / Admin CRUD
  createQuiz: (data) => apiClient.post('/quizzes', data),
  updateQuiz: (quizId, data) => apiClient.put(`/quizzes/${quizId}`, data),
  deleteQuiz: (quizId) => apiClient.delete(`/quizzes/${quizId}`),

  addQuestion: (quizId, data) => apiClient.post(`/quizzes/${quizId}/questions`, data),
  updateQuestion: (questionId, data) => apiClient.put(`/quizzes/questions/${questionId}`, data),
  deleteQuestion: (questionId) => apiClient.delete(`/quizzes/questions/${questionId}`),
};
