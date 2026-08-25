import React from 'react';
import { useTeacher } from '../contexts/TeacherContext';
import DashboardCard from '../components/DashboardCard';
import { FiBookOpen, FiUsers, FiVideo, FiFileText, FiTarget, FiEdit3 } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const TeacherDashboardOverview = () => {
  const { dashboardStats, loading } = useTeacher();

  if (loading || !dashboardStats) {
    return <div className="p-8 text-gray-500 font-medium">Aggregating dashboard data...</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome Back, Instructor</h1>
        <p className="text-gray-500 mt-2">Here is a quick overview of your teaching metrics and student engagements.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <DashboardCard 
          title="Total Courses" 
          value={dashboardStats.totalCourses} 
          subtext={`${dashboardStats.publishedCourses} Published`}
          icon={<FiBookOpen />} 
          colorClass="text-blue-600 bg-blue-50"
        />
        <DashboardCard 
          title="Total Students" 
          value={dashboardStats.totalStudents} 
          icon={<FiUsers />} 
          colorClass="text-indigo-600 bg-indigo-50"
        />
        <DashboardCard 
          title="Total Lessons" 
          value={dashboardStats.totalLessons} 
          icon={<FiVideo />} 
          colorClass="text-purple-600 bg-purple-50"
        />
        <DashboardCard 
          title="Avg Student Score" 
          value={`${dashboardStats.averageStudentScore}%`} 
          icon={<FiTarget />} 
          colorClass="text-green-600 bg-green-50"
        />
        <DashboardCard 
          title="Quizzes Created" 
          value={dashboardStats.totalQuizzes} 
          icon={<FiFileText />} 
          colorClass="text-orange-600 bg-orange-50"
        />
        <DashboardCard 
          title="Assignments" 
          value={dashboardStats.assignmentsCreated} 
          icon={<FiEdit3 />} 
          colorClass="text-pink-600 bg-pink-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link to="/teacher/dashboard/courses/new" className="p-4 rounded-xl border border-gray-100 hover:border-blue-500 hover:bg-blue-50 transition-colors flex flex-col items-center justify-center text-center gap-2 group">
              <FiBookOpen className="text-2xl text-gray-400 group-hover:text-blue-600" />
              <span className="font-medium text-gray-700 group-hover:text-blue-700">Create Course</span>
            </Link>
            <Link to="/teacher/dashboard/assignments" className="p-4 rounded-xl border border-gray-100 hover:border-blue-500 hover:bg-blue-50 transition-colors flex flex-col items-center justify-center text-center gap-2 group">
              <FiEdit3 className="text-2xl text-gray-400 group-hover:text-blue-600" />
              <span className="font-medium text-gray-700 group-hover:text-blue-700">New Assignment</span>
            </Link>
            <Link to="/teacher/dashboard/students" className="p-4 rounded-xl border border-gray-100 hover:border-blue-500 hover:bg-blue-50 transition-colors flex flex-col items-center justify-center text-center gap-2 group">
              <FiUsers className="text-2xl text-gray-400 group-hover:text-blue-600" />
              <span className="font-medium text-gray-700 group-hover:text-blue-700">View Students</span>
            </Link>
          </div>
        </div>

        {}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-2xl shadow-sm border border-gray-700 text-white flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold mb-2">Performance Analytics</h2>
            <p className="text-gray-400 text-sm">Detailed charts and graphs for your courses.</p>
          </div>
          <div className="mt-8">
            <Link to="/teacher/dashboard/analytics" className="inline-block px-6 py-3 bg-white text-gray-900 font-bold rounded-xl hover:bg-gray-100 transition-colors">
              View Analytics Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboardOverview;
