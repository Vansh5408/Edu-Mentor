import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiBook, FiSearch, FiUser } from 'react-icons/fi';
import clsx from 'clsx';

const BottomNavigation = () => {
  const navItems = [
    { icon: FiHome, label: 'Home', path: '/student/dashboard' },
    { icon: FiBook, label: 'Learn', path: '/student/courses' },
    { icon: FiSearch, label: 'Search', path: '/student/search' },
    { icon: FiUser, label: 'Profile', path: '/student/profile' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 md:hidden pb-safe">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => clsx(
              "flex flex-col items-center justify-center w-full h-full min-w-[44px] min-h-[44px] touch-manipulation transition-colors",
              isActive ? "text-primary" : "text-gray-500 hover:text-gray-900"
            )}
          >
            <item.icon className="text-xl mb-1" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNavigation;
