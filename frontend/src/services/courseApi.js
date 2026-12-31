import apiClient from './apiClient';

export const courseApi = {
  
  getCurriculumCatalog: (params) => apiClient.get('/courses/curriculum', { params }),
  getClasses: (params) => apiClient.get('/courses/classes', { params }),
  getSubjects: (params) => apiClient.get('/courses/subjects', { params }),
  getTeacherCourses: (params) => apiClient.get('/courses/teacher/mine', { params }),

  getAllCourses: (params) => apiClient.get('/courses', { params }),
  getCourseDetails: (courseId) => apiClient.get(`/courses/${courseId}`),
  getCourseChapters: (courseId) => apiClient.get(`/courses/${courseId}/chapters`),
  
  
  enrollInCourse: (courseId) => apiClient.post(`/courses/${courseId}/enroll`),
  getMyCourses: (params) => apiClient.get('/students/my-courses', { params }),

  
  createCourse: (formData) => apiClient.post('/courses', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateCourse: (courseId, formData) => apiClient.put(`/courses/${courseId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteCourse: (courseId) => apiClient.delete(`/courses/${courseId}`),
  
  createChapter: (courseId, data) => apiClient.post(`/courses/${courseId}/chapters`, data),
  updateChapter: (courseId, chapterId, data) => apiClient.put(`/courses/${courseId}/chapters/${chapterId}`, data),
  deleteChapter: (courseId, chapterId) => apiClient.delete(`/courses/${courseId}/chapters/${chapterId}`),

  createTopic: (chapterId, data) => apiClient.post(`/chapters/${chapterId}/topics`, data),
  getTopics: (chapterId) => apiClient.get(`/chapters/${chapterId}/topics`),
  updateTopic: (chapterId, topicId, data) => apiClient.put(`/chapters/${chapterId}/topics/${topicId}`, data),
  deleteTopic: (chapterId, topicId) => apiClient.delete(`/chapters/${chapterId}/topics/${topicId}`)
};
