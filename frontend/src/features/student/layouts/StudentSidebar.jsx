import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  FiHome, FiBookOpen, FiCompass, FiZap, FiFileText,
  FiAward, FiTrendingUp, FiBell, FiSettings, FiLogOut, FiX,
  FiMessageSquare, FiLayers, FiCheckCircle
} from 'react-icons/fi';
import { useAuth } from '../../../contexts/AuthContext';

const menuItems = [
  { name: 'Dashboard', icon: FiHome, path: '/student/dashboard' },
  { name: 'Test Engine', icon: FiZap, path: '/student/quizzes', badge: 'Live' },
  { name: 'My Courses', icon: FiBookOpen, path: '/student/courses' },
  { name: 'Classes & Boards', icon: FiCompass, path: '/student/classes' },
  { name: 'Assignments', icon: FiFileText, path: '/student/assignments' },
  { name: 'AI Tutor', icon: FiMessageSquare, path: '/student/ai-tutor' },
  { name: 'Progress & Analytics', icon: FiTrendingUp, path: '/student/progress' },
  { name: 'Leaderboard', icon: FiAward, path: '/student/leaderboard' },
  { name: 'Certificates', icon: FiCheckCircle, path: '/student/certificates' },
  { name: 'Notifications', icon: FiBell, path: '/student/notifications' },
  { name: 'Settings', icon: FiSettings, path: '/student/settings' },
];

const StudentSidebar = ({ isOpen, setIsOpen }) => {
  const { logout } = useAuth();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col flex-shrink-0 transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
          <Link to="/student/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-sm shadow-indigo-500/30">
              <FiLayers className="text-white text-lg" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Edu<span className="text-indigo-600">Mentor</span>
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 -mt-1">
                Student Portal
              </span>
            </div>
          </Link>
          <button
            type="button"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            onClick={() => setIsOpen(false)}
            aria-label="Close sidebar"
          >
            <FiX size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="text-lg shrink-0" />
                  {item.name}
                </span>
                {item.badge && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        <div className="p-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => logout()}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors w-full"
          >
            <FiLogOut className="text-lg" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default StudentSidebar;
