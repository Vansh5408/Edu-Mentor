import React from 'react';
import { useAdmin } from '../contexts/AdminContext';
import { FiUsers, FiMonitor, FiBookOpen, FiFileText } from 'react-icons/fi';

const AdminDashboardOverview = () => {
  const { dashboardStats, loading } = useAdmin();

  if (loading || !dashboardStats) {
    return <div className="p-8 text-gray-500 font-medium">Fetching platform metrics...</div>;
  }

  const StatCard = ({ title, value, subtext, icon, color }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-5">
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ${color}`}>
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-500 mb-1">{title}</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-gray-900">{value}</span>
        </div>
        {subtext && <p className="text-xs font-semibold text-gray-400 mt-1 uppercase tracking-wider">{subtext}</p>}
      </div>
    </div>
  );

  return (
    <div className="p-8 max-w-7xl mx-auto pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Platform Overview</h1>
        <p className="text-gray-500 mt-2">Enterprise command center for EduMentor.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard 
          title="Total Students" 
          value={dashboardStats.totalStudents} 
          icon={<FiUsers />} 
          color="text-blue-600 bg-blue-50"
        />
        <StatCard 
          title="Total Teachers" 
          value={dashboardStats.totalTeachers} 
          icon={<FiMonitor />} 
          color="text-purple-600 bg-purple-50"
        />
        <StatCard 
          title="Total Courses" 
          value={dashboardStats.totalCourses} 
          subtext={`${dashboardStats.publishedCourses} Published | ${dashboardStats.draftCourses} Draft`}
          icon={<FiBookOpen />} 
          color="text-orange-600 bg-orange-50"
        />
        <StatCard 
          title="Daily Active Users" 
          value={dashboardStats.dailyActiveUsers} 
          subtext={`Monthly: ${dashboardStats.monthlyActiveUsers}`}
          icon={<FiFileText />} 
          color="text-green-600 bg-green-50"
        />
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 min-h-[400px] flex items-center justify-center text-gray-400 font-medium">
        [Platform Growth Chart Placeholder (Recharts)]
      </div>
    </div>
  );
};

export default AdminDashboardOverview;
