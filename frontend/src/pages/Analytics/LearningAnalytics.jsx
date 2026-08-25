import React, { useEffect } from 'react';
import { useAnalytics } from '../../context/AnalyticsContext';
import MetricCard from '../../components/Analytics/MetricCard';
import ChartCard from '../../components/Analytics/ChartCard';
import ProgressChart from '../../components/Analytics/ProgressChart';
import { FiClock, FiCheckCircle, FiStar, FiTrendingUp } from 'react-icons/fi';
import { motion } from 'framer-motion';

const LearningAnalytics = () => {
  const { data, loading, error, fetchStudentAnalytics } = useAnalytics();

  useEffect(() => {
    fetchStudentAnalytics();
  }, [fetchStudentAnalytics]);

  if (loading || !data) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading Insights...</div>;
  if (error) return <div className="p-8 text-red-500 text-center">{error}</div>;

  const { stats, insights } = data;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Learning Journey</h1>
          <p className="text-gray-500">Track your progress and stay on top of your goals.</p>
        </div>
      </div>

      {}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Learning Time" value={`${stats.overview.totalLearningTimeMinutes} min`} icon={<FiClock />} trend="+15%" trendLabel="vs last week" />
        <MetricCard title="Lessons Completed" value={stats.overview.lessonsCompleted} icon={<FiCheckCircle />} />
        <MetricCard title="Avg. Quiz Score" value={`${stats.overview.averageQuizScore}%`} icon={<FiStar />} trend="+5%" trendLabel="improvement" />
        <MetricCard title="Learning Streak" value={`${stats.overview.learningStreak} days`} icon={<FiTrendingUp />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {}
        <div className="lg:col-span-2">
          <ChartCard title="Weekly Study Pattern">
            <ProgressChart data={stats.weeklyProgress} />
          </ChartCard>
        </div>

        {}
        <div className="space-y-6">
          <div className="bg-blue-600 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl">🤖</div>
            <h3 className="font-bold text-xl mb-4 relative z-10 flex items-center gap-2">
              <FiStar /> AI Insights
            </h3>
            <ul className="space-y-3 relative z-10 text-blue-50 text-sm">
              {insights.map((insight, idx) => (
                <motion.li 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.2 }}
                  key={idx} 
                  className="bg-white/10 p-3 rounded-lg border border-white/20 leading-relaxed"
                >
                  {insight}
                </motion.li>
              ))}
            </ul>
          </div>
          
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Topic Analysis</h3>
            <div className="mb-4">
              <p className="text-sm font-semibold text-green-600 mb-2">Strong Topics</p>
              <div className="flex flex-wrap gap-2">
                {stats.strongTopics.map(t => <span key={t} className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full border border-green-200">{t}</span>)}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-red-600 mb-2">Needs Review</p>
              <div className="flex flex-wrap gap-2">
                {stats.weakTopics.map(t => <span key={t} className="px-2 py-1 bg-red-50 text-red-700 text-xs rounded-full border border-red-200">{t}</span>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningAnalytics;
