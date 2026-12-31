import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import { SOCKET_BASE_URL } from '../../../services/apiClient';
import { notificationApi } from '../services/notificationApi';
import { useAuth } from '../../../contexts/AuthContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const auth = useAuth();
  const user = auth?.user;
  const authToken = auth?.token;
  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [socket, setSocket] = useState(null);

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const [notifRes, annRes] = await Promise.allSettled([
        notificationApi.getNotifications(),
        notificationApi.getAnnouncements(),
      ]);

      if (notifRes.status === 'fulfilled') {
        const list = notifRes.value?.data?.data ?? notifRes.value?.data ?? [];
        const safeNotifs = Array.isArray(list) ? list : [];
        setNotifications(safeNotifs);
        setUnreadCount(safeNotifs.filter((n) => !n.isRead).length);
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
    if (!user || !token) return undefined;

    fetchInitialData();

    const newSocket = io(SOCKET_BASE_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 3,
    });

    newSocket.on('new_notification', (notification) => {
      if (!notification) return;
      setNotifications((prev) => [notification, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    newSocket.on('new_announcement', (announcement) => {
      if (!announcement) return;
      setAnnouncements((prev) => [announcement, ...prev]);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [user, authToken, fetchInitialData]);

  const markAsRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all read', err);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await notificationApi.deleteNotification(id);
      setNotifications((prev) => {
        const target = prev.find((n) => n._id === id);
        if (target && !target.isRead) {
          setUnreadCount((c) => Math.max(0, c - 1));
        }
        return prev.filter((n) => n._id !== id);
      });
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
