import React, { useEffect, useState, useCallback } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { FiUsers, FiStar, FiBookOpen, FiFileText, FiRefreshCw } from 'react-icons/fi';
import apiClient from '../../services/apiClient';
import MetricCard from '../../components/Analytics/MetricCard';

const CourseAnalytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [teacherRes, legacyRes] = await Promise.allSettled([
        apiClient.get('/teacher/dashboard'),
        apiClient.get('/analytics/teacher/me'),
      ]);

      const teacherData = teacherRes.status === 'fulfilled' ? teacherRes.value?.data?.data : null;
      const legacyData = legacyRes.status === 'fulfilled' ? legacyRes.value?.data?.data ?? legacyRes.value?.data : null;

      setStats({
        totalStudents: teacherData?.totalStudents ?? legacyData?.overview?.totalStudents ?? 0,
        activeCourses: teacherData?.publishedCourses ?? teacherData?.totalCourses ?? legacyData?.overview?.activeCourses ?? 0,
        averageScore: teacherData?.averageStudentScore ?? legacyData?.overview?.averageCourseRating ?? 0,
        totalQuizzes: teacherData?.totalQuizzes ?? 0,
        totalLessons: teacherData?.totalLessons ?? 0,
        assignmentsCreated: teacherData?.assignmentsCreated ?? 0,
        engagement: Array.isArray(legacyData?.studentEngagement) ? legacyData.studentEngagement : [],
      });

      if (teacherRes.status === 'rejected' && legacyRes.status === 'rejected') {
        setError('Unable to load instructor analytics right now.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load instructor analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-500 text-sm font-medium">
        Loading instructor analytics...
      </div>
    );
  }

  const safeStats = stats || {};
  const chartData =
    safeStats.engagement?.length > 0
      ? safeStats.engagement.map((d) => ({ name: d.name || d.day, value: Number(d.engagement ?? d.value ?? 0) }))
      : [
          { name: 'Courses', value: Number(safeStats.activeCourses || 0), color: '#4f46e5' },
          { name: 'Lessons', value: Number(safeStats.totalLessons || 0), color: '#7c3aed' },
          { name: 'Quizzes', value: Number(safeStats.totalQuizzes || 0), color: '#0ea5e9' },
          { name: 'Assignments', value: Number(safeStats.assignmentsCreated || 0), color: '#10b981' },
        ];

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Course &amp; Cohort Analytics</h1>
          <p className="text-slate-500 text-sm mt-1">Monitor teaching metrics, courses, and student outcomes.</p>
        </div>
        <button
          type="button"
          onClick={loadAnalytics}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <FiRefreshCw /> Refresh
        </button>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard title="Total Students" value={safeStats.totalStudents ?? 0} icon={<FiUsers />} />
        <MetricCard title="Active Courses" value={safeStats.activeCourses ?? 0} icon={<FiBookOpen />} />
        <MetricCard title="Avg. Score" value={`${Math.round(Number(safeStats.averageScore || 0))}%`} icon={<FiStar />} />
        <MetricCard title="Quizzes Created" value={safeStats.totalQuizzes ?? 0} icon={<FiFileText />} />
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 mb-5">Content &amp; Engagement Overview</h3>
        <div className="w-full h-72 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
              <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={64}>
                {chartData.map((entry, idx) => (
                  <Cell key={`ca-${entry.name}-${idx}`} fill={entry.color || '#4f46e5'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default CourseAnalytics;
