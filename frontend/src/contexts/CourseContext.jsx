import React, { createContext, useContext, useState, useCallback } from 'react';
import { courseApi } from '../services/courseApi';
import { useAuth } from './AuthContext';

const CourseContext = createContext(null);

export const CourseProvider = ({ children }) => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMyCourses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (user.role === 'Student') {
        const res = await courseApi.getMyCourses();
        setCourses(res.data.data.enrollments.map(e => e.course));
      } else if (user.role === 'Teacher') {
        const res = await courseApi.getAllCourses(); 
        setCourses(res.data.data.courses);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const enroll = async (courseId) => {
    try {
      await courseApi.enrollInCourse(courseId);
      await fetchMyCourses(); 
      return true;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to enroll');
    }
  };

  return (
    <CourseContext.Provider value={{ courses, loading, error, fetchMyCourses, enroll }}>
      {children}
    </CourseContext.Provider>
  );
};

export const useCourse = () => {
  const context = useContext(CourseContext);
  if (!context) throw new Error('useCourse must be used within CourseProvider');
  return context;
};
