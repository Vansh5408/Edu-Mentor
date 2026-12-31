import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMenu, FiSearch, FiMessageSquare, FiZap } from 'react-icons/fi';
import { useAuth } from '../../../contexts/AuthContext';
import NotificationBell from '../../Notifications/components/NotificationBell';

const StudentNavbar = ({ setIsSidebarOpen }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const displayName = user?.fullName || user?.name || 'Student';
  const boardLabel = user?.board ? `${user.board}` : '';
  const classLabel = user?.classLevel || user?.class ? `Class ${user.classLevel || user.class}` : '';
  const subtitle = [boardLabel, classLabel].filter(Boolean).join(' • ') || 'Learner';

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      navigate('/student/search');
      return;
    }
    navigate(`/student/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-30 shrink-0">
      <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-xl">
        <button
          type="button"
          onClick={() => setIsSidebarOpen(true)}
          className="lg:hidden text-slate-600 hover:text-slate-900 focus:outline-none p-1.5 rounded-lg hover:bg-slate-100"
          aria-label="Open menu"
        >
          <FiMenu size={22} />
        </button>

        <form onSubmit={handleSearch} className="hidden sm:flex items-center bg-slate-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-400 border border-transparent rounded-xl px-3.5 py-2 w-full max-w-md transition-all">
          <FiSearch className="text-slate-400 mr-2 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chapters, courses, tests..."
            className="bg-transparent border-none outline-none text-sm w-full text-slate-700 placeholder:text-slate-400"
          />
        </form>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <Link
          to="/student/quizzes"
          className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm shadow-indigo-500/20 transition-colors"
        >
          <FiZap className="text-sm" />
          Start Test
        </Link>

        <Link
          to="/student/ai-tutor"
          className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
          title="AI Doubt Solver"
          aria-label="AI Doubt Solver"
        >
          <FiMessageSquare size={19} />
        </Link>

        <NotificationBell />

        <div className="h-7 w-px bg-slate-200 hidden sm:block" />

        <Link to="/student/dashboard" className="flex items-center gap-3 group">
          <div className="hidden md:block text-right">
            <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">
              {displayName}
            </p>
            <p className="text-xs text-slate-500 leading-tight mt-0.5">{subtitle}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-700 flex items-center justify-center font-bold overflow-hidden border border-indigo-200 text-sm">
            {user?.profileImage ? (
              <img src={user.profileImage} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </div>
        </Link>
      </div>
    </header>
  );
};

export default StudentNavbar;
