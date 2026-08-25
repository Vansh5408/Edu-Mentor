import React, { createContext, useContext, useState, useEffect } from 'react';
import { teacherApi } from '../services/teacherApi';

const TeacherContext = createContext(null);

export const TeacherProvider = ({ children }) => {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, studentsRes, assignRes] = await Promise.all([
        teacherApi.getDashboardStats(),
        teacherApi.getStudents(),
        teacherApi.getAssignments()
      ]);
      setDashboardStats(statsRes.data.data);
      setStudents(studentsRes.data.data);
      setAssignments(assignRes.data.data);
    } catch (error) {
      console.error('Failed to fetch teacher dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <TeacherContext.Provider value={{ dashboardStats, students, assignments, loading, refreshData: fetchDashboardData }}>
      {children}
    </TeacherContext.Provider>
  );
};

export const useTeacher = () => {
  const context = useContext(TeacherContext);
  if (!context) throw new Error('useTeacher must be used within TeacherProvider');
  return context;
};
