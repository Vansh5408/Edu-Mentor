import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiBookOpen, FiUsers, FiVideo, FiFileText, FiTarget, FiEdit3,
  FiDatabase, FiHelpCircle, FiRefreshCw,
} from 'react-icons/fi';
import { useTeacher } from '../contexts/TeacherContext';
import { useAuth } from '../../../contexts/AuthContext';
import DashboardCard from '../components/DashboardCard';

const TeacherDashboardOverview = () => {
  const { dashboardStats, loading, error, refreshData } = useTeacher();
  const { user } = useAuth();

  if (loading) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] text-slate-500 gap-3">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-sm font-medium">Aggregating dashboard data...</p>
      </div>
    );
  }

  const stats = dashboardStats || {
    totalCourses: 0,
    publishedCourses: 0,
    totalStudents: 0,
    totalLessons: 0,
    averageStudentScore: 0,
    totalQuizzes: 0,
    assignmentsCreated: 0,
  };

  const teacherName = user?.fullName || user?.name || 'Instructor';

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto pb-20 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Welcome Back, {teacherName}
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Manage courses, build CBSE/ICSE question banks, publish quizzes, and track cohort performance.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshData}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <FiRefreshCw /> Refresh
        </button>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <DashboardCard
          title="Total Courses"
          value={stats.totalCourses ?? 0}
          subtext={`${stats.publishedCourses ?? 0} Published`}
          icon={<FiBookOpen />}
          colorClass="text-indigo-600 bg-indigo-50"
        />
        <DashboardCard
          title="Total Students"
          value={stats.totalStudents ?? 0}
          icon={<FiUsers />}
          colorClass="text-blue-600 bg-blue-50"
        />
        <DashboardCard
          title="Total Lessons"
          value={stats.totalLessons ?? 0}
          icon={<FiVideo />}
          colorClass="text-purple-600 bg-purple-50"
        />
        <DashboardCard
          title="Avg Student Score"
          value={`${Math.round(Number(stats.averageStudentScore ?? 0))}%`}
          icon={<FiTarget />}
          colorClass="text-emerald-600 bg-emerald-50"
        />
        <DashboardCard
          title="Quizzes Created"
          value={stats.totalQuizzes ?? 0}
          icon={<FiFileText />}
          colorClass="text-amber-600 bg-amber-50"
        />
        <DashboardCard
          title="Assignments"
          value={stats.assignmentsCreated ?? 0}
          icon={<FiEdit3 />}
          colorClass="text-pink-600 bg-pink-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80">
          <h2 className="text-lg font-bold text-slate-900 mb-5">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            <Link
              to="/teacher/dashboard/question-bank"
              className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/70 transition-all flex flex-col items-center justify-center text-center gap-2 group"
            >
              <FiDatabase className="text-2xl text-slate-400 group-hover:text-indigo-600" />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-700">Question Bank</span>
            </Link>
            <Link
              to="/teacher/dashboard/quizzes"
              className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/70 transition-all flex flex-col items-center justify-center text-center gap-2 group"
            >
              <FiHelpCircle className="text-2xl text-slate-400 group-hover:text-indigo-600" />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-700">Manage Quizzes</span>
            </Link>
            <Link
              to="/teacher/dashboard/quizzes/new"
              className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/70 transition-all flex flex-col items-center justify-center text-center gap-2 group"
            >
              <FiFileText className="text-2xl text-slate-400 group-hover:text-indigo-600" />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-700">Build Quiz</span>
            </Link>
            <Link
              to="/teacher/dashboard/courses/new"
              className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/70 transition-all flex flex-col items-center justify-center text-center gap-2 group"
            >
              <FiBookOpen className="text-2xl text-slate-400 group-hover:text-indigo-600" />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-700">Create Course</span>
            </Link>
            <Link
              to="/teacher/dashboard/assignments"
              className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/70 transition-all flex flex-col items-center justify-center text-center gap-2 group"
            >
              <FiEdit3 className="text-2xl text-slate-400 group-hover:text-indigo-600" />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-700">Assignments</span>
            </Link>
            <Link
              to="/teacher/dashboard/students"
              className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/70 transition-all flex flex-col items-center justify-center text-center gap-2 group"
            >
              <FiUsers className="text-2xl text-slate-400 group-hover:text-indigo-600" />
              <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-700">View Students</span>
            </Link>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 p-7 rounded-2xl shadow-md text-white flex flex-col justify-between">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-bold uppercase tracking-wider mb-4">
              Assessment Engine
            </span>
            <h2 className="text-2xl font-extrabold mb-2">Performance Analytics</h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Monitor course engagement, quiz accuracy trends, and identify chapters where students need extra support.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/teacher/dashboard/analytics"
              className="inline-flex items-center justify-center px-5 py-2.5 bg-white text-slate-900 font-bold text-sm rounded-xl hover:bg-slate-100 transition-colors"
            >
              View Analytics
            </Link>
            <Link
              to="/teacher/dashboard/question-bank"
              className="inline-flex items-center justify-center px-5 py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-500 transition-colors"
            >
              Add Questions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboardOverview;
