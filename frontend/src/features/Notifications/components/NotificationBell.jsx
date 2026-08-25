import React from 'react';
import { FiBell } from 'react-icons/fi';
import { useNotifications } from '../contexts/NotificationContext';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';

const NotificationBell = () => {
  const { unreadCount } = useNotifications();
  const { user } = useAuth();
  
  
  let basePath = '/student';
  if (user?.role === 'Teacher') basePath = '/teacher/dashboard';
  if (user?.role === 'Admin') basePath = '/admin';

  return (
    <Link to={`${basePath}/notifications`} className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors flex items-center justify-center">
      <FiBell className="text-xl" />
      {unreadCount > 0 && (
        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full border-2 border-white">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  );
};

export default NotificationBell;
