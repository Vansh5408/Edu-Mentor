import React, { useEffect, useState, useCallback } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { FiClock, FiCheckCircle, FiStar, FiTrendingUp, FiRefreshCw } from 'react-icons/fi';
import apiClient from '../../services/apiClient';
import MetricCard from '../../components/Analytics/MetricCard';

const LearningAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/analytics/student/me');
      const payload = res?.data?.data ?? res?.data ?? {};
      setData(payload);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load learning analytics right now.');
      setData({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) return <div className="p-10 text-center text-slate-500 text-sm">Loading insights...</div>;

  const overview = data?.stats?.overview || data?.overview || data || {};
  const weeklyProgress = Array.isArray(data?.stats?.weeklyProgress) ? data.stats.weeklyProgress : [];
  const insights = Array.isArray(data?.insights) ? data.insights : [];
  const strongTopics = Array.isArray(data?.stats?.strongTopics) ? data.stats.strongTopics : [];
  const weakTopics = Array.isArray(data?.stats?.weakTopics) ? data.stats.weakTopics : [];

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Learning Journey</h1>
          <p className="text-slate-500 text-sm mt-1">Track your study consistency, strengths, and focus areas.</p>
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
        <MetricCard title="Learning Time" value={`${overview.totalLearningTimeMinutes ?? 0} min`} icon={<FiClock />} />
        <MetricCard title="Lessons Completed" value={overview.lessonsCompleted ?? overview.completedLessons ?? 0} icon={<FiCheckCircle />} />
        <MetricCard title="Avg. Quiz Score" value={`${Math.round(Number(overview.averageQuizScore ?? overview.averageScore ?? 0))}%`} icon={<FiStar />} />
        <MetricCard title="Learning Streak" value={`${overview.learningStreak ?? overview.currentStreak ?? 0} days`} icon={<FiTrendingUp />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-5">Weekly Study Pattern</h3>
          {weeklyProgress.length === 0 ? (
            <div className="h-64 flex items-center justify-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-sm text-slate-500">
              No weekly study data logged yet.
            </div>
          ) : (
            <div className="w-full h-72 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyProgress} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                  <Bar dataKey="hours" fill="#4f46e5" radius={[8, 8, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-md">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <FiStar /> Learning Insights
            </h3>
            {insights.length === 0 ? (
              <p className="text-indigo-100 text-sm">Complete more quizzes to receive targeted insights.</p>
            ) : (
              <ul className="space-y-3 text-indigo-50 text-sm">
                {insights.map((insight, idx) => (
                  <li key={idx} className="bg-white/10 p-3 rounded-xl border border-white/15">
                    {typeof insight === 'string' ? insight : insight.message}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900">Topic Analysis</h3>
            <div>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-2">Strong Topics</p>
              {strongTopics.length === 0 ? (
                <p className="text-xs text-slate-400">No strong topics identified yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {strongTopics.map((t) => (
                    <span key={t} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div>
              <p className="text-xs font-bold text-rose-600 uppercase tracking-wider mb-2">Needs Review</p>
              {weakTopics.length === 0 ? (
                <p className="text-xs text-slate-400">No weak topics identified yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {weakTopics.map((t) => (
                    <span key={t} className="px-2.5 py-1 bg-rose-50 text-rose-700 text-xs font-semibold rounded-full border border-rose-200">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningAnalytics;
