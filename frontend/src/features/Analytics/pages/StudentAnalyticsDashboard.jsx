import React from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useAnalytics } from '../contexts/AnalyticsContext';
import { StudyTimeChart } from '../components/StudyTimeChart';
import { FiBook, FiClock, FiActivity, FiTrendingUp, FiTarget, FiRefreshCw, FiZap } from 'react-icons/fi';

const OverviewCard = ({ title, value, icon, bgColor, textColor }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:-translate-y-0.5 transition-transform">
    <div className={`w-13 h-13 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${bgColor} ${textColor}`}>
      {icon}
    </div>
    <div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
      <h4 className="text-2xl font-black text-slate-900">{value}</h4>
    </div>
  </div>
);

const getBarColor = (score) => {
  if (score >= 80) return '#10b981';
  if (score >= 60) return '#4f46e5';
  return '#f43f5e';
};

const StudentAnalyticsDashboard = () => {
  const { dashboard, subjects, studyTime, quizHistory, recommendations, loading, error, refreshData } = useAnalytics();

  if (loading) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] text-slate-500 gap-3">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="font-medium text-sm">Compiling your performance metrics...</p>
      </div>
    );
  }

  const safeDash = dashboard || {
    completedLessons: 0,
    averageScore: 0,
    learningHours: 0,
    currentStreak: 0,
    completedQuizzes: 0,
  };

  const chartSubjects = subjects.map((s) => ({
    subject: s.subject || 'Subject',
    score: Math.round(Number(s.averageScore || 0)),
  }));

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Performance Analytics</h1>
          <p className="text-slate-500 mt-1 text-sm">Track your board preparation, accuracy, and learning insights.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={refreshData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <FiRefreshCw /> Refresh
          </button>
          <Link
            to="/student/quizzes"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition-colors"
          >
            <FiZap /> Take Practice Test
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <OverviewCard title="Completed Lessons" value={safeDash.completedLessons ?? 0} icon={<FiBook />} bgColor="bg-indigo-50" textColor="text-indigo-600" />
        <OverviewCard title="Avg Quiz Score" value={`${Math.round(Number(safeDash.averageScore || 0))}%`} icon={<FiTarget />} bgColor="bg-emerald-50" textColor="text-emerald-600" />
        <OverviewCard title="Learning Hours" value={`${safeDash.learningHours ?? 0}h`} icon={<FiClock />} bgColor="bg-purple-50" textColor="text-purple-600" />
        <OverviewCard title="Current Streak" value={`${safeDash.currentStreak ?? 0} Days`} icon={<FiActivity />} bgColor="bg-amber-50" textColor="text-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        <div className="lg:col-span-2 space-y-7">
          <StudyTimeChart data={studyTime} />

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-5">Subject Performance</h3>
            {chartSubjects.length === 0 ? (
              <div className="py-10 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <p className="text-sm font-medium text-slate-600">No subject analytics yet.</p>
                <p className="text-xs text-slate-400 mt-1">Attempt a chapter test to see subject-wise mastery.</p>
              </div>
            ) : (
              <>
                <div className="w-full h-64 min-w-0 mb-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartSubjects} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="subject" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <Tooltip
                        formatter={(val) => [`${val}%`, 'Avg Score']}
                        contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                      />
                      <Bar dataKey="score" radius={[8, 8, 0, 0]} maxBarSize={56}>
                        {chartSubjects.map((entry, index) => (
                          <Cell key={`subj-${entry.subject}-${index}`} fill={getBarColor(entry.score)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-4">
                  {subjects.map((sub, idx) => (
                    <div key={`${sub.subject}-${idx}`}>
                      <div className="flex justify-between text-sm font-semibold text-slate-700 mb-1.5">
                        <span>{sub.subject}</span>
                        <span>{Math.round(Number(sub.averageScore || 0))}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5">
                        <div
                          className={`h-2.5 rounded-full transition-all ${
                            sub.averageScore >= 80
                              ? 'bg-emerald-500'
                              : sub.averageScore >= 60
                                ? 'bg-indigo-600'
                                : 'bg-rose-500'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(0, Number(sub.averageScore || 0)))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="space-y-7">
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-2xl border border-indigo-100 shadow-sm">
            <h3 className="text-lg font-bold text-indigo-950 mb-4 flex items-center gap-2">
              <FiTrendingUp /> Learning Insights
            </h3>
            {recommendations.length === 0 ? (
              <p className="text-sm text-indigo-800/70">Complete a few tests to unlock personalized study recommendations.</p>
            ) : (
              <div className="space-y-3">
                {recommendations.map((rec, idx) => (
                  <div key={rec._id || idx} className="bg-white p-4 rounded-xl shadow-xs border border-indigo-100/80">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          rec.insightType === 'Warning'
                            ? 'bg-rose-500'
                            : rec.insightType === 'Improvement'
                              ? 'bg-emerald-500'
                              : 'bg-indigo-500'
                        }`}
                      />
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        {rec.insightType || 'Tip'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-800 font-medium">{rec.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Recent Quizzes</h3>
              <Link to="/student/quizzes?tab=history" className="text-xs font-bold text-indigo-600 hover:underline">
                View All
              </Link>
            </div>
            {quizHistory.length === 0 ? (
              <p className="text-sm text-slate-500">No quiz attempts yet. Start your first test!</p>
            ) : (
              <div className="space-y-3">
                {quizHistory.slice(0, 5).map((quiz) => {
                  const pct = Math.round(Number(quiz.percentage || 0));
                  const targetLink = quiz.quizRef?._id
                    ? `/student/quiz/${quiz.quizRef._id}/result`
                    : `/student/quiz/result/${quiz._id}`;
                  return (
                    <Link
                      key={quiz._id}
                      to={targetLink}
                      className="flex justify-between items-center border-b border-slate-100 pb-3 last:border-0 last:pb-0 hover:bg-slate-50 rounded-lg px-2 py-1 -mx-2 transition-colors"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {quiz.quizRef?.title || quiz.title || 'Practice Test'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {quiz.createdAt ? new Date(quiz.createdAt).toLocaleDateString() : ''}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 ${
                          quiz.passed || pct >= 40 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {pct}%
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentAnalyticsDashboard;
