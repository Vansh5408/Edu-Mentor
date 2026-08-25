import apiClient from '../../../services/apiClient';

export const quizApi = {
  
  getCourseQuizzes: (courseId) => apiClient.get(`/quizzes/course/${courseId}`),
  getQuizById: (quizId) => apiClient.get(`/quizzes/${quizId}`),
  getQuizQuestions: (quizId) => apiClient.get(`/quizzes/${quizId}/questions`),
  
  
  startQuiz: (quizId) => apiClient.post(`/quizzes/${quizId}/start`),
  autoSave: (quizId, data) => apiClient.put(`/quizzes/${quizId}/save`, data),
  submitQuiz: (quizId) => apiClient.post(`/quizzes/${quizId}/submit`),
  getQuizResult: (quizId) => apiClient.get(`/quizzes/${quizId}/result`),

  
  createQuiz: (data) => apiClient.post('/quizzes', data),
  updateQuiz: (quizId, data) => apiClient.put(`/quizzes/${quizId}`, data),
  deleteQuiz: (quizId) => apiClient.delete(`/quizzes/${quizId}`),
  
  addQuestion: (quizId, data) => apiClient.post(`/quizzes/${quizId}/questions`, data),
  updateQuestion: (questionId, data) => apiClient.put(`/quizzes/questions/${questionId}`, data),
  deleteQuestion: (questionId) => apiClient.delete(`/quizzes/questions/${questionId}`)
};
