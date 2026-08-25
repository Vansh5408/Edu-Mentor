import React from 'react';
import { useNotifications } from '../contexts/NotificationContext';
import { FiBell, FiCheck, FiInfo, FiAlertCircle, FiAward, FiBook } from 'react-icons/fi';

const getIconForType = (type) => {
  switch(type) {
    case 'Course': return <FiBook className="text-blue-500" />;
    case 'Achievement': return <FiAward className="text-yellow-500" />;
    case 'Warning': return <FiAlertCircle className="text-red-500" />;
    default: return <FiInfo className="text-gray-500" />;
  }
};

const NotificationCenter = () => {
  const { notifications, announcements, markAsRead, markAllAsRead, unreadCount } = useNotifications();

  return (
    <div className="p-8 max-w-5xl mx-auto pb-20">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 mt-1">Stay updated with course progress and platform alerts.</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-bold hover:bg-blue-100 transition-colors">
            <FiCheck /> Mark all as read
          </button>
        )}
      </div>

      {announcements.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Announcements</h2>
          <div className="space-y-4">
            {announcements.map(ann => (
              <div key={ann._id} className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-md">
                <div className="flex items-center gap-3 mb-2">
                  <FiBell className="text-xl text-blue-200" />
                  <h3 className="font-bold text-lg">{ann.title}</h3>
                </div>
                <p className="text-blue-100">{ann.description}</p>
                <p className="text-xs text-blue-300 mt-4">{new Date(ann.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-gray-500">You're all caught up!</div>
          ) : (
            notifications.map(notif => (
              <div 
                key={notif._id} 
                onClick={() => !notif.isRead && markAsRead(notif._id)}
                className={`p-5 flex gap-4 transition-colors cursor-pointer ${notif.isRead ? 'bg-white' : 'bg-blue-50/50 hover:bg-blue-50'}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${notif.isRead ? 'bg-gray-100' : 'bg-blue-100'}`}>
                  {getIconForType(notif.type)}
                </div>
                <div className="flex-1">
                  <h4 className={`text-sm mb-1 ${notif.isRead ? 'font-semibold text-gray-700' : 'font-bold text-gray-900'}`}>{notif.title}</h4>
                  <p className="text-sm text-gray-600">{notif.message}</p>
                  <p className="text-xs text-gray-400 mt-2">{new Date(notif.createdAt).toLocaleString()}</p>
                </div>
                {!notif.isRead && (
                  <div className="flex-shrink-0 flex items-center justify-center w-8">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationCenter;
