import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { teacherApi } from '../services/teacherApi';

const TeacherContext = createContext(null);

export const TeacherProvider = ({ children }) => {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, studentsRes, assignRes] = await Promise.allSettled([
        teacherApi.getDashboardStats(),
        teacherApi.getStudents(),
        teacherApi.getAssignments(),
      ]);

      if (statsRes.status === 'fulfilled') {
        setDashboardStats(statsRes.value?.data?.data ?? null);
      } else {
        setDashboardStats(null);
      }

      if (studentsRes.status === 'fulfilled') {
        const list = studentsRes.value?.data?.data ?? [];
        setStudents(Array.isArray(list) ? list : []);
      }

      if (assignRes.status === 'fulfilled') {
        const list = assignRes.value?.data?.data ?? [];
        setAssignments(Array.isArray(list) ? list : []);
      }

      const failedLabels = [];
      if (statsRes.status === 'rejected') failedLabels.push('dashboard metrics');
      if (studentsRes.status === 'rejected') failedLabels.push('students');
      if (assignRes.status === 'rejected') failedLabels.push('assignments');

      if (failedLabels.length === 3) {
        setError('Unable to load teacher dashboard metrics right now.');
      } else if (failedLabels.length > 0) {
        setError(`Some data could not be loaded: ${failedLabels.join(', ')}.`);
      }
    } catch (err) {
      console.error('Failed to fetch teacher dashboard data', err);
      setError('Unable to load teacher dashboard metrics right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <TeacherContext.Provider
      value={{
        dashboardStats,
        students,
        assignments,
        loading,
        error,
        refreshData: fetchDashboardData,
      }}
    >
      {children}
    </TeacherContext.Provider>
  );
};

export const useTeacher = () => {
  const context = useContext(TeacherContext);
  if (!context) throw new Error('useTeacher must be used within TeacherProvider');
  return context;
};
