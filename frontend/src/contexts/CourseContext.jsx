import React, { createContext, useContext, useState, useCallback } from 'react';
import { courseApi } from '../services/courseApi';
import { useAuth } from './AuthContext';
import { extractApiError, normalizeRole } from '../utils/roleUtils';

const CourseContext = createContext(null);

export const CourseProvider = ({ children }) => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMyCourses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const role = normalizeRole(user.role);
      if (role === 'student') {
        const res = await courseApi.getMyCourses();
        const enrollments = res.data?.data?.enrollments ?? res.data?.enrollments ?? [];
        setCourses(enrollments.map((e) => e.course || e).filter(Boolean));
      } else {
        const res = await courseApi.getAllCourses();
        const list = res.data?.data?.courses ?? res.data?.courses ?? res.data?.data ?? [];
        setCourses(Array.isArray(list) ? list : []);
      }
    } catch (err) {
      setError(extractApiError(err, 'Failed to fetch courses'));
    } finally {
      setLoading(false);
    }
  }, [user]);

  const enroll = useCallback(async (courseId) => {
    try {
      await courseApi.enrollInCourse(courseId);
      await fetchMyCourses();
      return true;
    } catch (err) {
      throw new Error(extractApiError(err, 'Failed to enroll'));
    }
  }, [fetchMyCourses]);

  return (
    <CourseContext.Provider value={{ courses, loading, error, fetchMyCourses, enroll }}>
      {children}
    </CourseContext.Provider>
  );
};

// eslint-disable-next-line react/only-export-components
export const useCourse = () => {
  const context = useContext(CourseContext);
  if (!context) throw new Error('useCourse must be used within CourseProvider');
  return context;
};
