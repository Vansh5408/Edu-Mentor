import React from 'react';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { StudyTimeChart } from '../components/StudyTimeChart';
import { FiBook, FiAward, FiClock, FiActivity, FiTrendingUp, FiTarget } from 'react-icons/fi';

const OverviewCard = ({ title, value, icon, bgColor, textColor }) => (
  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:-translate-y-1 transition-transform">
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${bgColor} ${textColor}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
      <h4 className="text-2xl font-black text-gray-900">{value}</h4>
    </div>
  </div>
);

const StudentAnalyticsDashboard = () => {
  const { dashboard, subjects, studyTime, quizHistory, recommendations, loading } = useAnalytics();

  if (loading || !dashboard) {
    return <div className="p-8 h-full flex items-center justify-center font-medium text-gray-500">Compiling your performance metrics...</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 pb-20">
      
      {}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Performance Analytics</h1>
        <p className="text-gray-500 mt-1">Track your progress and get AI-powered insights.</p>
      </div>

      {}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <OverviewCard title="Completed Lessons" value={dashboard.completedLessons} icon={<FiBook />} bgColor="bg-blue-50" textColor="text-blue-600" />
        <OverviewCard title="Avg Quiz Score" value={`${Math.round(dashboard.averageScore)}%`} icon={<FiTarget />} bgColor="bg-green-50" textColor="text-green-600" />
        <OverviewCard title="Learning Hours" value={`${dashboard.learningHours}h`} icon={<FiClock />} bgColor="bg-purple-50" textColor="text-purple-600" />
        <OverviewCard title="Current Streak" value={`${dashboard.currentStreak} Days`} icon={<FiActivity />} bgColor="bg-orange-50" textColor="text-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {}
        <div className="lg:col-span-2 space-y-8">
          <StudyTimeChart data={studyTime} />
          
          {}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Subject Performance</h3>
            <div className="space-y-6">
              {subjects.map((sub, idx) => (
                <div key={idx}>
                  <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
                    <span>{sub.subject}</span>
                    <span>{sub.averageScore}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div 
                      className={`h-2.5 rounded-full ${sub.averageScore >= 80 ? 'bg-green-500' : sub.averageScore >= 60 ? 'bg-blue-500' : 'bg-red-500'}`} 
                      style={{ width: `${sub.averageScore}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {}
        <div className="space-y-8">
          
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-2xl border border-indigo-100 shadow-sm">
            <h3 className="text-lg font-bold text-indigo-900 mb-4 flex items-center gap-2">
              <FiTrendingUp /> Learning Insights
            </h3>
            <div className="space-y-3">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-indigo-50">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-2 h-2 rounded-full ${rec.insightType === 'Warning' ? 'bg-red-500' : rec.insightType === 'Improvement' ? 'bg-green-500' : 'bg-blue-500'}`}></span>
                    <span className="text-xs font-bold text-gray-500 uppercase">{rec.insightType}</span>
                  </div>
                  <p className="text-sm text-gray-800 font-medium">{rec.message}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Quizzes</h3>
            <div className="space-y-4">
              {quizHistory.slice(0, 5).map(quiz => (
                <div key={quiz._id} className="flex justify-between items-center border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900 truncate max-w-[180px]">{quiz.quizRef?.title || 'Unknown Quiz'}</p>
                    <p className="text-xs text-gray-500">{new Date(quiz.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-lg text-xs font-bold ${quiz.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {Math.round(quiz.percentage)}%
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};

export default StudentAnalyticsDashboard;
