import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FiHome, FiBookOpen, FiCompass, FiLayers, FiCheckCircle, 
  FiAward, FiTrendingUp, FiBookmark, FiBell, FiUser, FiSettings, FiLogOut, FiX
} from 'react-icons/fi';
import { useAuth } from '../../../contexts/AuthContext';

const menuItems = [
  { name: 'Dashboard', icon: <FiHome />, path: '/student/dashboard' },
  { name: 'My Courses', icon: <FiBookOpen />, path: '/student/courses' },
  { name: 'Browse Courses', icon: <FiCompass />, path: '/student/classes' },
  { name: 'Subjects', icon: <FiLayers />, path: '/student/subjects' },
  { name: 'Quiz Practice', icon: <FiCheckCircle />, path: '/student/quizzes' },
  { name: 'Leaderboard', icon: <FiAward />, path: '/student/leaderboard' },
  { name: 'Progress', icon: <FiTrendingUp />, path: '/student/progress' },
  { name: 'Bookmarks', icon: <FiBookmark />, path: '/student/bookmarks' },
  { name: 'Notifications', icon: <FiBell />, path: '/student/notifications' },
  { name: 'Profile', icon: <FiUser />, path: '/student/profile' },
  { name: 'Settings', icon: <FiSettings />, path: '/student/settings' },
];

const StudentSidebar = ({ isOpen, setIsOpen }) => {
  const { logout } = useAuth();

  return (
    <>
      {}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {}
      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : '-100%' }}
        className="fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col transition-transform lg:translate-x-0"
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">E</span>
            </div>
            <span className="text-xl font-bold text-gray-900">EduMentor</span>
          </div>
          <button className="lg:hidden text-gray-500 hover:text-gray-900" onClick={() => setIsOpen(false)}>
            <FiX size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-hide">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors
                ${isActive 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }
              `}
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </NavLink>
          ))}
        </div>

        <div className="p-4 border-t border-gray-200">
          <button 
            onClick={() => logout()}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-red-600 hover:bg-red-50 transition-colors w-full"
          >
            <FiLogOut className="text-lg" /> Logout
          </button>
        </div>
      </motion.aside>
    </>
  );
};

export default StudentSidebar;
