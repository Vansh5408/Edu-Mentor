import React, { useEffect, useState } from 'react';
import { useGamification } from '../contexts/GamificationContext';
import { gamificationApi } from '../services/gamificationApi';
import XPProgressRing from '../components/XPProgressRing';
import { FiAward, FiStar, FiZap, FiTrendingUp } from 'react-icons/fi';

const RewardsDashboard = () => {
  const { profile, fetchProfile } = useGamification();
  const [devFeedback, setDevFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleDevTriggerXP = async (actionType) => {
    setDevFeedback({ type: '', text: '' });
    try {
      await gamificationApi.addXP({ actionType });
      await fetchProfile();
      setDevFeedback({ type: 'success', text: `Triggered ${actionType}.` });
    } catch (err) {
      setDevFeedback({
        type: 'error',
        text: err.response?.data?.message || err.message || 'Failed to trigger XP event.',
      });
    }
  };

  if (!profile) return <div className="p-8">Loading Profile...</div>;

  const totalXP = Number(profile.totalXP ?? 0) || 0;
  const currentLevel = Math.max(1, Number(profile.currentLevel ?? profile.level ?? 1) || 1);
  const xpForNextLevel = Number(profile.xpForNextLevel);
  const rewardPoints = profile.rewardPoints ?? profile.coins ?? 0;
  const streakObj = profile.streaks ?? profile.streak ?? {};

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Rewards Profile</h1>
        <p className="text-gray-500 mt-1">Track your progress, earn XP, and unlock badges.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {}
        <div className="md:col-span-1 bg-white p-6 rounded-3xl shadow-sm border border-gray-200 flex flex-col items-center justify-center">
          <XPProgressRing currentXP={totalXP} requiredXP={Number.isFinite(xpForNextLevel) ? xpForNextLevel : 0} level={currentLevel} />
          <h2 className="text-xl font-bold mt-4 text-gray-900">Total XP: {totalXP}</h2>
          {Number.isFinite(xpForNextLevel) && xpForNextLevel > 0 && (
            <p className="text-sm text-gray-500 mt-1">{Math.max(0, xpForNextLevel - totalXP)} XP to next level</p>
          )}
        </div>

        {}
        <div className="md:col-span-2 grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-3xl border border-yellow-100 flex items-center gap-4">
            <div className="w-14 h-14 bg-yellow-400 text-white rounded-2xl flex items-center justify-center text-2xl shadow-inner"><FiStar /></div>
            <div>
              <p className="text-sm text-yellow-800 font-bold uppercase tracking-wider">Reward Points</p>
              <h3 className="text-3xl font-black text-yellow-900">{rewardPoints}</h3>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-3xl border border-blue-100 flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-600 text-white rounded-2xl flex items-center justify-center text-2xl shadow-inner"><FiTrendingUp /></div>
            <div>
              <p className="text-sm text-blue-800 font-bold uppercase tracking-wider">Global Rank</p>
              <h3 className="text-3xl font-black text-blue-900">#{profile.rank || '-'}</h3>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-3xl border border-purple-100 flex items-center gap-4 col-span-2">
            <div className="w-14 h-14 bg-purple-600 text-white rounded-2xl flex items-center justify-center text-2xl shadow-inner"><FiZap /></div>
            <div>
              <p className="text-sm text-purple-800 font-bold uppercase tracking-wider">Current Streak</p>
              <h3 className="text-3xl font-black text-purple-900">{streakObj.currentStreak || 0} Days</h3>
              <p className="text-xs text-purple-600 mt-1">Longest: {streakObj.longestStreak || 0} days</p>
            </div>
          </div>
        </div>
      </div>

      {import.meta.env.DEV && (
        <div className="bg-slate-900 text-slate-100 p-6 rounded-2xl">
          <h3 className="font-bold mb-4 flex items-center gap-2"><FiAward className="text-yellow-400" /> Dev Tools (Test Triggers)</h3>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => handleDevTriggerXP('DAILY_LOGIN')} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg font-mono text-sm">+10 XP (Login)</button>
            <button onClick={() => handleDevTriggerXP('QUIZ_COMPLETED')} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg font-mono text-sm">+50 XP (Quiz)</button>
            <button onClick={() => handleDevTriggerXP('COURSE_COMPLETED')} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg font-mono text-sm">+500 XP (Course)</button>
          </div>
          {devFeedback.text && (
            <p className={`text-xs mt-3 ${devFeedback.type === 'error' ? 'text-rose-400' : 'text-emerald-400'}`}>
              {devFeedback.text}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default RewardsDashboard;
