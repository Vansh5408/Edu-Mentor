import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  FiHome, FiBook, FiClipboard, FiUsers, FiTrendingUp, FiSettings,
  FiLogOut, FiHelpCircle, FiDatabase, FiBell, FiLayers,
} from 'react-icons/fi';
import { useAuth } from '../../../contexts/AuthContext';

const navItems = [
  { name: 'Dashboard', path: '/teacher/dashboard', icon: FiHome, end: true },
  { name: 'My Courses', path: '/teacher/dashboard/courses', icon: FiBook },
  { name: 'Quizzes & Tests', path: '/teacher/dashboard/quizzes', icon: FiHelpCircle },
  { name: 'Question Bank', path: '/teacher/dashboard/question-bank', icon: FiDatabase },
  { name: 'Assignments', path: '/teacher/dashboard/assignments', icon: FiClipboard },
  { name: 'Students', path: '/teacher/dashboard/students', icon: FiUsers },
  { name: 'Analytics', path: '/teacher/dashboard/analytics', icon: FiTrendingUp },
  { name: 'Notifications', path: '/teacher/dashboard/notifications', icon: FiBell },
  { name: 'Settings', path: '/teacher/dashboard/settings', icon: FiSettings },
];

const TeacherSidebar = () => {
  const { logout } = useAuth();

  return (
    <aside className="w-64 bg-slate-950 text-slate-300 h-screen flex flex-col flex-shrink-0 border-r border-slate-800">
      <div className="p-5 border-b border-slate-800">
        <Link to="/teacher/dashboard" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <FiLayers className="text-white text-lg" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-white tracking-tight">
              Edu<span className="text-indigo-400">Mentor</span>
            </h2>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold -mt-0.5">
              Teacher Portal
            </p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-3 py-5 flex flex-col gap-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-500/20'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`
              }
            >
              <Icon className="text-lg shrink-0" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800">
        <button
          type="button"
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all"
        >
          <FiLogOut className="text-lg" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default TeacherSidebar;
