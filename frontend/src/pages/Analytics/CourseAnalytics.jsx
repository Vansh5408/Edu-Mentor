import React, { useEffect } from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import MetricCard from '../../components/Analytics/MetricCard';
import ChartCard from '../../components/Analytics/ChartCard';
import ProgressChart from '../../components/Analytics/ProgressChart'; 
import FilterPanel from '../../components/Analytics/FilterPanel';
import { FiUsers, FiStar, FiDollarSign, FiPlayCircle } from 'react-icons/fi';

const CourseAnalytics = () => {
  const { data, loading, error, fetchTeacherAnalytics } = useAnalytics();

  useEffect(() => {
    fetchTeacherAnalytics();
  }, [fetchTeacherAnalytics]);

  if (loading || !data) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading Analytics...</div>;
  if (error) return <div className="p-8 text-red-500 text-center">{error}</div>;

  const { overview, studentEngagement } = data;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Instructor Dashboard</h1>
        <p className="text-gray-500">Monitor course performance and student engagement.</p>
      </div>

      <FilterPanel onDownload={() => alert('Downloading CSV...')} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <MetricCard title="Total Students" value={overview.totalStudents} icon={<FiUsers />} trend="+12" trendLabel="new this week" />
        <MetricCard title="Active Courses" value={overview.activeCourses} icon={<FiPlayCircle />} />
        <MetricCard title="Avg. Rating" value={overview.averageCourseRating} icon={<FiStar />} />
        <MetricCard title="Revenue Generated" value={`$${overview.totalRevenueGenerated}`} icon={<FiDollarSign />} trend="+5%" trendLabel="vs last month" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ChartCard title="Daily Engagement Score">
             {}
            <ProgressChart data={studentEngagement.map(d => ({ day: d.name, hours: d.engagement }))} />
          </ChartCard>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Top Performing Content</h3>
          <ul className="space-y-4 divide-y divide-gray-100 dark:divide-gray-700">
            <li className="pt-2">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Advanced React Patterns</p>
              <div className="flex justify-between items-center mt-1 text-xs text-gray-500">
                <span>98% Completion</span>
                <span className="text-yellow-500 font-bold">4.9 ★</span>
              </div>
            </li>
            <li className="pt-2">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">State Management 101</p>
              <div className="flex justify-between items-center mt-1 text-xs text-gray-500">
                <span>92% Completion</span>
                <span className="text-yellow-500 font-bold">4.7 ★</span>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CourseAnalytics;
