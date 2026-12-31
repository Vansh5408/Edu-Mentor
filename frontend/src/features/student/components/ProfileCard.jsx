import React from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiAward } from 'react-icons/fi';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../../components/Button/Button';

const ProfileCard = ({ stats }) => {
  const { user } = useAuth();
  const displayName = user?.fullName || user?.name || 'Student';
  const board = user?.board || 'CBSE / ICSE';
  const cls = user?.classLevel || user?.class ? `Class ${user.classLevel || user.class}` : 'All Classes';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="h-22 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 relative">
        <Link
          to="/student/settings"
          className="absolute top-3 right-3 bg-white/20 hover:bg-white/30 p-2 rounded-full text-white transition-colors"
          title="Settings"
          aria-label="Settings"
        >
          <FiEdit2 size={15} />
        </Link>
      </div>

      <div className="px-6 pb-6 text-center relative">
        <div className="w-18 h-18 bg-white rounded-full mx-auto -mt-9 mb-3 p-1 shadow-md">
          <div className="w-full h-full bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-2xl font-black overflow-hidden">
            {user?.profileImage ? (
              <img src={user.profileImage} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </div>
        </div>

        <h3 className="text-lg font-extrabold text-slate-900">{displayName}</h3>
        <p className="text-slate-500 text-xs font-medium mb-4">{cls} • {board}</p>

        <div className="flex justify-center items-center gap-2 bg-amber-50 text-amber-700 py-2 px-3 rounded-xl font-semibold text-xs mb-5 border border-amber-100">
          <FiAward className="text-base" />
          {stats?.completedQuizzes > 0 ? `${stats.completedQuizzes} Tests Completed` : 'Active Learner'}
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
          <div>
            <p className="text-slate-400 text-[10px] uppercase tracking-wider font-bold mb-1">Avg Score</p>
            <p className="text-lg font-black text-slate-900">{Math.round(Number(stats?.averageScore || 0))}%</p>
          </div>
          <div>
            <p className="text-slate-400 text-[10px] uppercase tracking-wider font-bold mb-1">Streak</p>
            <p className="text-lg font-black text-slate-900">{stats?.currentStreak ?? 0}d</p>
          </div>
        </div>

        <Link to="/student/progress" className="block mt-5">
          <Button variant="secondary" className="w-full text-sm">View Full Analytics</Button>
        </Link>
      </div>
    </div>
  );
};

export default ProfileCard;
