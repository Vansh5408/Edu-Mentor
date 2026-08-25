import React from 'react';
import { FiMenu, FiSearch, FiBell, FiMessageSquare, FiSun } from 'react-icons/fi';
import { useAuth } from '../../../contexts/AuthContext';

const StudentNavbar = ({ setIsSidebarOpen }) => {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-30">
      
      <div className="flex items-center gap-4">
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="lg:hidden text-gray-500 hover:text-gray-900 focus:outline-none p-1"
        >
          <FiMenu size={24} />
        </button>
        
        <div className="hidden sm:flex items-center bg-gray-100 rounded-lg px-3 py-2 w-64 md:w-96">
          <FiSearch className="text-gray-400 mr-2" />
          <input 
            type="text" 
            placeholder="Search courses, quizzes..." 
            className="bg-transparent border-none outline-none text-sm w-full text-gray-700"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-6">
        
        <div className="flex items-center gap-3 text-gray-500">
          <button className="hover:text-blue-600 transition-colors p-1"><FiSun size={20} /></button>
          <button className="hover:text-blue-600 transition-colors p-1 relative">
            <FiMessageSquare size={20} />
            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <button className="hover:text-blue-600 transition-colors p-1 relative">
            <FiBell size={20} />
            <span className="absolute top-0 right-0 w-2 h-2 bg-blue-500 rounded-full"></span>
          </button>
        </div>

        <div className="h-8 w-px bg-gray-200"></div>

        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="hidden md:block text-right">
            <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{user?.fullName || 'Student'}</p>
            <p className="text-xs text-gray-500">Class 10</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold overflow-hidden border border-blue-200">
            {user?.profileImage ? (
              <img src={user.profileImage} alt={user.fullName} className="w-full h-full object-cover" />
            ) : (
              (user?.fullName?.charAt(0) || 'S').toUpperCase()
            )}
          </div>
        </div>

      </div>
    </header>
  );
};

export default StudentNavbar;
