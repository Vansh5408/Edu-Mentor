import React from 'react';
import { useNotifications } from '../contexts/NotificationContext';
import { FiBell, FiCheck, FiInfo, FiAlertCircle, FiAward, FiBook, FiTrash2, FiRefreshCw } from 'react-icons/fi';

const getIconForType = (type) => {
  switch ((type || '').toLowerCase()) {
    case 'course':
      return <FiBook className="text-indigo-600" />;
    case 'achievement':
      return <FiAward className="text-amber-500" />;
    case 'warning':
    case 'alert':
      return <FiAlertCircle className="text-rose-500" />;
    default:
      return <FiInfo className="text-slate-500" />;
  }
};

const NotificationCenter = () => {
  const ctx = useNotifications();
  const notifications = ctx?.notifications || [];
  const announcements = ctx?.announcements || [];
  const unreadCount = ctx?.unreadCount || 0;
  const loading = ctx?.loading || false;

  return (
    <div className="p-6 sm:p-8 max-w-5xl mx-auto pb-20">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Notifications</h1>
          <p className="text-slate-500 mt-1 text-sm">Stay updated with course progress, test alerts, and announcements.</p>
        </div>
        <div className="flex items-center gap-2">
          {ctx?.refresh && (
            <button
              type="button"
              onClick={ctx.refresh}
              className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              <FiRefreshCw className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
          )}
          {unreadCount > 0 && ctx?.markAllAsRead && (
            <button
              type="button"
              onClick={ctx.markAllAsRead}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-colors"
            >
              <FiCheck /> Mark all read ({unreadCount})
            </button>
          )}
        </div>
      </div>

      {announcements.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Announcements</h2>
          <div className="space-y-4">
            {announcements.map((ann) => (
              <div
                key={ann._id}
                className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-md"
              >
                <div className="flex items-center gap-3 mb-2">
                  <FiBell className="text-xl text-indigo-200 shrink-0" />
                  <h3 className="font-bold text-lg">{ann.title}</h3>
                </div>
                <p className="text-indigo-100 text-sm">{ann.description || ann.message}</p>
                {ann.createdAt && (
                  <p className="text-xs text-indigo-200/80 mt-3">{new Date(ann.createdAt).toLocaleString()}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Activity</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden divide-y divide-slate-100">
          {loading && notifications.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">Loading notifications...</div>
          ) : notifications.length === 0 ? (
            <div className="p-12 text-center">
              <FiBell className="mx-auto text-4xl text-slate-300 mb-3" />
              <p className="font-semibold text-slate-700">You&apos;re all caught up!</p>
              <p className="text-sm text-slate-500 mt-1">New quiz reminders, scores, and platform updates will appear here.</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif._id}
                className={`p-5 flex gap-4 items-start transition-colors ${
                  notif.isRead ? 'bg-white' : 'bg-indigo-50/40 hover:bg-indigo-50/70'
                }`}
              >
                <button
                  type="button"
                  onClick={() => !notif.isRead && ctx?.markAsRead?.(notif._id)}
                  className="flex flex-1 gap-4 text-left"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      notif.isRead ? 'bg-slate-100' : 'bg-indigo-100'
                    }`}
                  >
                    {getIconForType(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h4 className={`text-sm ${notif.isRead ? 'font-semibold text-slate-700' : 'font-bold text-slate-900'}`}>
                        {notif.title}
                      </h4>
                      {!notif.isRead && <span className="w-2 h-2 bg-indigo-600 rounded-full shrink-0" />}
                    </div>
                    <p className="text-sm text-slate-600">{notif.message}</p>
                    {notif.createdAt && (
                      <p className="text-xs text-slate-400 mt-1.5">{new Date(notif.createdAt).toLocaleString()}</p>
                    )}
                  </div>
                </button>

                {ctx?.deleteNotification && (
                  <button
                    type="button"
                    onClick={() => ctx.deleteNotification(notif._id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Delete notification"
                    aria-label="Delete notification"
                  >
                    <FiTrash2 size={16} />
                  </button>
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
