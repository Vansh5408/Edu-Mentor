import React, { useEffect } from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import MetricCard from '../../components/Analytics/MetricCard';
import ChartCard from '../../components/Analytics/ChartCard';
import RevenueChart from '../../components/Analytics/RevenueChart';
import UserGrowthChart from '../../components/Analytics/UserGrowthChart';
import FilterPanel from '../../components/Analytics/FilterPanel';
import { FiDollarSign, FiUsers, FiUserMinus, FiActivity } from 'react-icons/fi';
import { motion } from 'framer-motion';

const BusinessIntelligence = () => {
  const { data, loading, error, fetchPlatformAnalytics } = useAnalytics();

  useEffect(() => {
    fetchPlatformAnalytics();
  }, [fetchPlatformAnalytics]);

  if (loading || !data) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading Platform Intelligence...</div>;
  if (error) return <div className="p-8 text-red-500 text-center">{error}</div>;

  const { stats, insights } = data;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Business Intelligence</h1>
        <p className="text-gray-500">Platform-wide overview of revenue, growth, and engagement.</p>
      </div>

      <FilterPanel onDownload={() => alert('Downloading Platform Report...')} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Revenue" value={`$${stats.overview.totalRevenue.toLocaleString()}`} icon={<FiDollarSign />} trend="+15%" trendLabel="YTD" />
        <MetricCard title="Active Users" value={stats.overview.activeUsers.toLocaleString()} icon={<FiUsers />} trend="+8%" />
        <MetricCard title="Retention Rate" value={`${stats.overview.retentionRate}%`} icon={<FiActivity />} />
        <MetricCard title="Churn Rate" value={`${stats.overview.churnRate}%`} icon={<FiUserMinus />} trend="-0.5%" trendLabel="improvement" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Revenue Growth">
          <RevenueChart data={stats.revenueData} />
        </ChartCard>
        
        <ChartCard title="User Acquisition">
          <UserGrowthChart data={stats.userGrowth} />
        </ChartCard>
      </div>

      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-6 text-white shadow-lg">
        <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
          🧠 Executive Insights
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {insights.map((insight, idx) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.2 }}
              key={idx} 
              className="bg-white/10 p-4 rounded-xl border border-white/20"
            >
              <p className="text-sm leading-relaxed">{insight}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BusinessIntelligence;
