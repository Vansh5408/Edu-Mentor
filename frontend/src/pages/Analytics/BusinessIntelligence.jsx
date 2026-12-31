import React, { useEffect, useState, useCallback } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { FiUsers, FiBookOpen, FiMonitor, FiActivity, FiRefreshCw } from 'react-icons/fi';
import apiClient from '../../services/apiClient';
import MetricCard from '../../components/Analytics/MetricCard';

const BusinessIntelligence = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [adminRes, biRes] = await Promise.allSettled([
        apiClient.get('/admin/dashboard'),
        apiClient.get('/analytics/platform'),
      ]);

      const adminData = adminRes.status === 'fulfilled' ? adminRes.value?.data?.data : null;
      const biData = biRes.status === 'fulfilled' ? biRes.value?.data?.data ?? biRes.value?.data : null;

      setData({
        totalStudents: adminData?.totalStudents ?? 0,
        totalTeachers: adminData?.totalTeachers ?? 0,
        totalCourses: adminData?.totalCourses ?? 0,
        publishedCourses: adminData?.publishedCourses ?? 0,
        activeUsers: biData?.stats?.overview?.activeUsers ?? ((adminData?.totalStudents ?? 0) + (adminData?.totalTeachers ?? 0)),
        insights: Array.isArray(biData?.insights) ? biData.insights : [],
      });

      if (adminRes.status === 'rejected' && biRes.status === 'rejected') {
        setError('Unable to load platform intelligence metrics right now.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load platform intelligence.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <div className="p-10 text-center text-slate-500 text-sm">Loading platform intelligence...</div>;

  const safe = data || {};
  const breakdown = [
    { name: 'Students', count: Number(safe.totalStudents || 0), color: '#4f46e5' },
    { name: 'Teachers', count: Number(safe.totalTeachers || 0), color: '#7c3aed' },
    { name: 'Courses', count: Number(safe.totalCourses || 0), color: '#0ea5e9' },
    { name: 'Published', count: Number(safe.publishedCourses || 0), color: '#10b981' },
  ];

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Business Intelligence</h1>
          <p className="text-slate-500 text-sm mt-1">Platform-wide overview of growth, users, and course inventory.</p>
        </div>
        <button
          type="button"
          onClick={loadData}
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
        <MetricCard title="Active Users" value={safe.activeUsers ?? 0} icon={<FiActivity />} />
        <MetricCard title="Students" value={safe.totalStudents ?? 0} icon={<FiUsers />} />
        <MetricCard title="Teachers" value={safe.totalTeachers ?? 0} icon={<FiMonitor />} />
        <MetricCard title="Total Courses" value={safe.totalCourses ?? 0} icon={<FiBookOpen />} />
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 mb-5">Platform Distribution</h3>
        <div className="w-full h-72 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={breakdown} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
              <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={64}>
                {breakdown.map((entry, idx) => (
                  <Cell key={`bi-${entry.name}-${idx}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {safe.insights?.length > 0 && (
        <div className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-md">
          <h3 className="font-bold text-lg mb-4">Executive Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {safe.insights.map((insight, idx) => (
              <div key={idx} className="bg-white/10 p-4 rounded-xl border border-white/15 text-sm">
                {typeof insight === 'string' ? insight : insight.message}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BusinessIntelligence;
