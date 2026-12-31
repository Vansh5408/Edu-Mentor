import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  FiGrid, FiUsers, FiCheckCircle, FiDatabase, FiFileText,
  FiActivity, FiBell, FiAward, FiSettings, FiLogOut, FiLayers, FiBarChart2,
} from 'react-icons/fi';
import { useAuth } from '../../../contexts/AuthContext';

const navItems = [
  { name: 'Overview', path: '/admin/dashboard', icon: FiGrid, end: true },
  { name: 'Users', path: '/admin/users', icon: FiUsers },
  { name: 'Course Approvals', path: '/admin/courses', icon: FiCheckCircle },
  { name: 'Question Bank', path: '/admin/question-bank', icon: FiDatabase },
  { name: 'Exam Manager', path: '/admin/exams', icon: FiFileText },
  { name: 'Certificates', path: '/admin/certificates', icon: FiAward },
  { name: 'Broadcasts', path: '/admin/notifications', icon: FiBell },
  { name: 'Analytics', path: '/admin/analytics', icon: FiBarChart2 },
  { name: 'Audit Logs', path: '/admin/audit-logs', icon: FiActivity },
  { name: 'System Settings', path: '/admin/settings', icon: FiSettings },
];

const AdminSidebar = () => {
  const { logout } = useAuth();

  return (
    <aside className="w-64 bg-[#0B0F19] text-slate-400 h-screen flex flex-col flex-shrink-0 border-r border-slate-800/80">
      <div className="p-5 border-b border-slate-800/80">
        <Link to="/admin/dashboard" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-rose-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/20">
            <FiLayers className="text-white text-lg" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-white tracking-tight">
              Edu<span className="text-rose-500">Mentor</span>
            </h2>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold -mt-0.5">
              Admin Console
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
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-150 text-sm font-medium ${
                  isActive
                    ? 'bg-rose-500/15 text-rose-400 font-semibold shadow-[inset_2px_0_0_0_#f43f5e]'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                }`
              }
            >
              <Icon className="text-lg shrink-0" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800/80">
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all text-sm font-medium"
        >
          <FiLogOut className="text-lg" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
