import React from 'react';
import { useMonitoring } from '../../context/MonitoringContext';
import { TrendingUp, Users, BookOpen, DollarSign, Activity } from 'lucide-react';

const BusinessIntelligence = () => {
  const { businessData, loading } = useMonitoring();

  if (loading) return <div className="p-8 text-center text-gray-500">Loading Business Analytics...</div>;
  if (!businessData) return <div className="p-8 text-center text-red-500">Failed to load business intelligence data.</div>;

  const metrics = businessData.metrics || {};

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <TrendingUp className="w-8 h-8 mr-3 text-emerald-500" />
            Business Intelligence
          </h1>
          <p className="text-gray-500 mt-2">High-level overview of platform growth, user engagement, and revenue.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Total Users</h3>
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {(metrics.totalUsers || 0).toLocaleString()}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Daily Active Users</h3>
            <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {(metrics.dailyActiveUsers || 0).toLocaleString()}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Active Courses</h3>
            <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {(metrics.totalCourses || 0).toLocaleString()}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Total Revenue</h3>
            <div className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            ${(metrics.totalRevenue || 0).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 h-80 flex items-center justify-center">
          <div className="text-center text-gray-400">
            <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>User Growth Chart Placeholder</p>
            <p className="text-sm">Implement with Recharts</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 h-80 flex items-center justify-center">
          <div className="text-center text-gray-400">
            <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Revenue Trends Chart Placeholder</p>
            <p className="text-sm">Implement with Recharts</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessIntelligence;
