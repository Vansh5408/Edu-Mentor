import React from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from 'recharts';
import { useAdmin } from '../contexts/AdminContext';
import {
  FiUsers, FiMonitor, FiBookOpen, FiDatabase, FiFileText, FiRefreshCw, FiCheckCircle,
} from 'react-icons/fi';

const StatCard = ({ title, value, subtext, icon, color }) => (
  <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 flex items-center gap-4">
    <div className={`w-13 h-13 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${color}`}>
      {icon}
    </div>
    <div className="min-w-0">
      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{title}</h3>
      <span className="text-2xl sm:text-3xl font-black text-slate-900">{value}</span>
      {subtext && <p className="text-[11px] font-semibold text-slate-400 mt-1 truncate">{subtext}</p>}
    </div>
  </div>
);

const AdminDashboardOverview = () => {
  const { dashboardStats, users, pendingCourses, loading, error, refreshData } = useAdmin();

  if (loading) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] text-slate-500 gap-3">
        <div className="w-10 h-10 border-4 border-rose-200 border-t-rose-600 rounded-full animate-spin" />
        <p className="text-sm font-medium">Fetching platform metrics...</p>
      </div>
    );
  }

  const stats = dashboardStats || {};
  const studentCount = stats.totalStudents ?? users.filter((u) => (u.role || '').toLowerCase() === 'student').length;
  const teacherCount = stats.totalTeachers ?? users.filter((u) => (u.role || '').toLowerCase() === 'teacher').length;
  const adminCount = stats.totalAdmins ?? users.filter((u) => (u.role || '').toLowerCase() === 'admin').length;
  const totalCourses = stats.totalCourses ?? 0;
  const publishedCourses = stats.publishedCourses ?? 0;
  const draftCourses = stats.draftCourses ?? Math.max(0, totalCourses - publishedCourses);
  const totalQuestions = stats.totalQuestions ?? stats.questionCount ?? '—';
  const totalAttempts = stats.totalAttempts ?? stats.attemptCount ?? '—';

  const platformBars = [
    { label: 'Students', count: Number(studentCount) || 0, color: '#4f46e5' },
    { label: 'Teachers', count: Number(teacherCount) || 0, color: '#7c3aed' },
    { label: 'Admins', count: Number(adminCount) || 0, color: '#f43f5e' },
    { label: 'Courses', count: Number(totalCourses) || 0, color: '#0ea5e9' },
    { label: 'Published', count: Number(publishedCourses) || 0, color: '#10b981' },
  ];

  const coursePie = [
    { name: 'Published', value: Number(publishedCourses) || 0, color: '#10b981' },
    { name: 'Draft', value: Number(draftCourses) || 0, color: '#f59e0b' },
    { name: 'Pending', value: Array.isArray(pendingCourses) ? pendingCourses.length : 0, color: '#6366f1' },
  ].filter((d) => d.value > 0);

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto pb-20 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Platform Overview</h1>
          <p className="text-slate-500 text-sm mt-1">Real-time command center for EduMentor users, courses, and tests.</p>
        </div>
        <button
          type="button"
          onClick={refreshData}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <FiRefreshCw /> Refresh Metrics
        </button>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <StatCard
          title="Students"
          value={studentCount}
          icon={<FiUsers />}
          color="text-indigo-600 bg-indigo-50"
        />
        <StatCard
          title="Teachers"
          value={teacherCount}
          icon={<FiMonitor />}
          color="text-purple-600 bg-purple-50"
        />
        <StatCard
          title="Courses"
          value={totalCourses}
          subtext={`${publishedCourses} Published • ${draftCourses} Draft`}
          icon={<FiBookOpen />}
          color="text-sky-600 bg-sky-50"
        />
        <StatCard
          title="Questions"
          value={totalQuestions}
          icon={<FiDatabase />}
          color="text-emerald-600 bg-emerald-50"
        />
        <StatCard
          title="Test Attempts"
          value={totalAttempts}
          subtext={stats.totalQuizzes !== undefined ? `${stats.totalQuizzes} Quizzes` : undefined}
          icon={<FiFileText />}
          color="text-rose-600 bg-rose-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-900">Platform Entity Breakdown</h2>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Live DB Counts</span>
          </div>
          <div className="w-full h-72 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformBars} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56}>
                  {platformBars.map((entry, idx) => (
                    <Cell key={`bar-${entry.label}-${idx}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 flex flex-col">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Course Publishing Mix</h2>
          {coursePie.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 p-6">
              <FiBookOpen className="text-3xl text-slate-300 mb-2" />
              <p className="text-sm font-medium text-slate-600">No courses created yet.</p>
            </div>
          ) : (
            <div className="w-full h-64 min-w-0 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={coursePie} dataKey="value" nameKey="name" innerRadius={52} outerRadius={84} paddingAngle={4}>
                    {coursePie.map((entry, idx) => (
                      <Cell key={`pie-${entry.name}-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          to="/admin/users"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-indigo-400 hover:shadow-sm transition-all flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl">
            <FiUsers />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm">Manage Users &amp; Roles</p>
            <p className="text-xs text-slate-500">{users.length} total accounts</p>
          </div>
        </Link>
        <Link
          to="/admin/courses"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-emerald-400 hover:shadow-sm transition-all flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
            <FiCheckCircle />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm">Course Approvals</p>
            <p className="text-xs text-slate-500">{pendingCourses.length} pending review</p>
          </div>
        </Link>
        <Link
          to="/admin/question-bank"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-purple-400 hover:shadow-sm transition-all flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl">
            <FiDatabase />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm">Question Bank</p>
            <p className="text-xs text-slate-500">Manage CBSE &amp; ICSE MCQs</p>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboardOverview;
