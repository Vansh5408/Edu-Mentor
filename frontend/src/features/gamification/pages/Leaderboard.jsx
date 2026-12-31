import React, { useEffect } from 'react';
import { useGamification } from '../contexts/GamificationContext';
import { FiAward } from 'react-icons/fi';

const Leaderboard = () => {
  const { leaderboard, fetchLeaderboard } = useGamification();

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-black text-gray-900 tracking-tight">Global Leaderboard</h1>
        <p className="text-gray-500 mt-2 text-lg">Top scholars ranked by total Experience Points.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {leaderboard.map((student, idx) => (
            <div key={student._id} className="p-6 flex items-center gap-6 hover:bg-gray-50 transition-colors">
              <div className="flex-shrink-0 w-12 text-center">
                {idx === 0 ? <span className="text-3xl">🥇</span> : idx === 1 ? <span className="text-3xl">🥈</span> : idx === 2 ? <span className="text-3xl">🥉</span> : <span className="text-xl font-bold text-gray-400">#{idx + 1}</span>}
              </div>
              
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-100 to-blue-50 flex items-center justify-center font-bold text-blue-600 text-xl overflow-hidden shadow-inner">
                {student.student?.profilePicture ? <img src={student.student.profilePicture} alt="Profile" className="w-full h-full object-cover" /> : (student.student?.name?.charAt(0) || '?')}
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900">{student.student?.name}</h3>
                <p className="text-sm text-gray-500 font-medium flex items-center gap-1">Level {student.currentLevel}</p>
              </div>
              
              <div className="text-right">
                <p className="text-2xl font-black text-blue-600">{(student.totalXP ?? 0).toLocaleString()}</p>
                <p className="text-xs font-bold text-gray-400 tracking-widest uppercase">XP</p>
              </div>
            </div>
          ))}
          {leaderboard.length === 0 && (
            <div className="p-12 text-center text-gray-500">No data available yet. Start earning XP!</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
