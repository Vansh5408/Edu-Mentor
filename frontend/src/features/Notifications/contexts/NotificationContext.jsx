import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { io } from 'socket.io-client';
import { SOCKET_BASE_URL } from '../../../services/apiClient';
import { notificationApi } from '../services/notificationApi';
import { useAuth } from '../../../contexts/AuthContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const auth = useAuth();
  const userId = auth?.user?._id || auth?.user?.id || null;
  const authToken = auth?.token;
  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [socket, setSocket] = useState(null);

  const unreadCount = useMemo(
    () => notifications.reduce((count, n) => count + (n && !n.isRead ? 1 : 0), 0),
    [notifications]
  );

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const [notifRes, annRes] = await Promise.allSettled([
        notificationApi.getNotifications(),
        notificationApi.getAnnouncements(),
      ]);

      if (notifRes.status === 'fulfilled') {
        const list = notifRes.value?.data?.data ?? notifRes.value?.data ?? [];
        setNotifications(Array.isArray(list) ? list : []);
      }

      if (annRes.status === 'fulfilled') {
        const list = annRes.value?.data?.data ?? annRes.value?.data ?? [];
        setAnnouncements(Array.isArray(list) ? list : []);
      }
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = authToken || localStorage.getItem('accessToken');
    if (!userId || !token) return undefined;

    fetchInitialData();

    const newSocket = io(SOCKET_BASE_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 3,
    });

    newSocket.on('new_notification', (notification) => {
      if (!notification) return;
      setNotifications((prev) => {
        if (notification._id && prev.some((n) => n._id === notification._id)) {
          return prev;
        }
        return [notification, ...prev];
      });
    });

    newSocket.on('new_announcement', (announcement) => {
      if (!announcement) return;
      setAnnouncements((prev) => {
        if (announcement._id && prev.some((a) => a._id === announcement._id)) {
          return prev;
        }
        return [announcement, ...prev];
      });
    });

    newSocket.on('connect_error', (err) => {
      console.error('Notification socket connection error:', err?.message || err);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [userId, authToken, fetchInitialData]);

  const markAsRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all read', err);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await notificationApi.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      console.error('Failed to delete notification', err);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        announcements,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        refresh: fetchInitialData,
        socket,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
