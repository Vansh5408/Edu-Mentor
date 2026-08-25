import React, { createContext, useContext, useState, useEffect } from 'react';
import { adminApi } from '../services/adminApi';

const AdminContext = createContext(null);

export const AdminProvider = ({ children }) => {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingCourses, setPendingCourses] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, coursesRes, logsRes] = await Promise.all([
        adminApi.getDashboardStats(),
        adminApi.getUsers(),
        adminApi.getPendingCourses(),
        adminApi.getAuditLogs()
      ]);
      setDashboardStats(statsRes.data.data);
      setUsers(usersRes.data.data);
      setPendingCourses(coursesRes.data.data);
      setAuditLogs(logsRes.data.data);
    } catch (error) {
      console.error('Failed to fetch admin dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <AdminContext.Provider value={{ 
      dashboardStats, users, pendingCourses, auditLogs, loading, 
      refreshData: fetchDashboardData 
    }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) throw new Error('useAdmin must be used within AdminProvider');
  return context;
};
