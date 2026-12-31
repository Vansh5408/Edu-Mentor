import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { adminApi } from '../services/adminApi';

const AdminContext = createContext(null);

export const AdminProvider = ({ children }) => {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingCourses, setPendingCourses] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, usersRes, coursesRes, logsRes] = await Promise.allSettled([
        adminApi.getDashboardStats(),
        adminApi.getUsers(),
        adminApi.getPendingCourses(),
        adminApi.getAuditLogs(),
      ]);

      if (statsRes.status === 'fulfilled') {
        setDashboardStats(statsRes.value?.data?.data ?? null);
      } else {
        setDashboardStats(null);
      }

      if (usersRes.status === 'fulfilled') {
        const list = usersRes.value?.data?.data ?? [];
        setUsers(Array.isArray(list) ? list : list.users || []);
      }

      if (coursesRes.status === 'fulfilled') {
        const list = coursesRes.value?.data?.data ?? [];
        setPendingCourses(Array.isArray(list) ? list : list.courses || []);
      }

      if (logsRes.status === 'fulfilled') {
        const list = logsRes.value?.data?.data ?? [];
        setAuditLogs(Array.isArray(list) ? list : list.logs || []);
      }

      const allFailed = [statsRes, usersRes, coursesRes, logsRes].every((r) => r.status === 'rejected');
      if (allFailed) {
        setError('Unable to load admin console metrics right now. Please verify your admin session.');
      }
    } catch (err) {
      console.error('Failed to fetch admin dashboard data', err);
      setError('Unable to load admin console data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <AdminContext.Provider
      value={{
        dashboardStats,
        users,
        pendingCourses,
        auditLogs,
        loading,
        error,
        refreshData: fetchDashboardData,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) throw new Error('useAdmin must be used within AdminProvider');
  return context;
};
