import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiBook, FiVideo, FiClipboard, FiUsers, FiTrendingUp, FiSettings, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../../contexts/AuthContext';

const navItems = [
  { name: 'Dashboard', path: '/teacher/dashboard', icon: <FiHome /> },
  { name: 'My Courses', path: '/teacher/dashboard/courses', icon: <FiBook /> },
  { name: 'Assignments', path: '/teacher/dashboard/assignments', icon: <FiClipboard /> },
  { name: 'Students', path: '/teacher/dashboard/students', icon: <FiUsers /> },
  { name: 'Analytics', path: '/teacher/dashboard/analytics', icon: <FiTrendingUp /> },
  { name: 'Settings', path: '/teacher/dashboard/settings', icon: <FiSettings /> }
];

const TeacherSidebar = () => {
  const { logout } = useAuth();

  return (
    <aside className="w-64 bg-gray-900 text-gray-300 h-screen flex flex-col flex-shrink-0">
      <div className="p-6 border-b border-gray-800">
        <h2 className="text-xl font-bold text-white tracking-wide">Edu<span className="text-blue-500">Mentor</span></h2>
        <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">Teacher Portal</p>
      </div>

      <nav className="flex-1 px-4 py-6 flex flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path === '/teacher/dashboard'}
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-blue-600 text-white font-medium shadow-md shadow-blue-500/20' 
                  : 'hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-500 transition-all"
        >
          <FiLogOut />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default TeacherSidebar;
