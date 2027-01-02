import React from 'react';
import { FiBell } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useNotifications } from '../contexts/NotificationContext';
import { useAuth } from '../../../contexts/AuthContext';

const NotificationBell = () => {
  const notifCtx = useNotifications();
  const unreadCount = notifCtx?.unreadCount || 0;
  const { user } = useAuth();

  const role = (user?.role || '').toLowerCase();
  let basePath = '/student';
  if (role === 'teacher') basePath = '/teacher/dashboard';
  else if (role === 'admin') basePath = '/admin';
  else if (role === 'parent') basePath = '/parent';

  return (
    <Link
      to={`${basePath}/notifications`}
      className="relative p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors flex items-center justify-center"
      title="Notifications"
      aria-label="Notifications"
    >
      <FiBell className="text-xl" />
      {unreadCount > 0 && (
        <span className="absolute top-0.5 right-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold leading-none text-white bg-rose-600 rounded-full border-2 border-white">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  );
};

export default NotificationBell;
