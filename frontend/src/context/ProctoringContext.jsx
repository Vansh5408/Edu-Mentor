import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import api, { SOCKET_BASE_URL } from "../services/apiClient";

const ProctoringContext = createContext(null);

export const useProctoring = () => {
  const context = useContext(ProctoringContext);
  if (!context) throw new Error('useProctoring must be used within ProctoringProvider');
  return context;
};

export const ProctoringProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [config] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const [status, setStatus] = useState('idle');
  const socketRef = useRef(null);
  const sessionRef = useRef(null);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const recordEvent = useCallback(async (eventType, metadata = {}) => {
    const activeSession = sessionRef.current;
    if (!activeSession) return;
    try {
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit('proctor_event', {
          eventType,
          metadata,
          examId: activeSession.examId,
        });
      } else {
        await api.post('/proctoring/events', {
          sessionId: activeSession._id,
          eventType,
          metadata,
        });
      }
    } catch (e) {
      console.error('Failed to log event', e);
    }
  }, []);

  useEffect(() => {
    if (session && !socketRef.current) {
      const token = localStorage.getItem('accessToken');

      const socket = io(`${SOCKET_BASE_URL}/proctoring`, {
        auth: { token },
        withCredentials: true,
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 3,
      });
      socketRef.current = socket;

      socket.on('connect', () => {
        if (sessionRef.current?._id) {
          socket.emit('join_session', sessionRef.current._id);
        }
      });

      socket.on('warning', (msg) => {
        setWarnings((prev) => [...prev, msg]);
      });

      const hbInterval = setInterval(() => {
        recordEvent('heartbeat', { battery: navigator.getBattery ? 'supported' : 'unsupported' });
      }, 30000);

      return () => {
        clearInterval(hbInterval);
        socket.disconnect();
        socketRef.current = null;
      };
    }
  }, [session, recordEvent]);

  useEffect(() => {
    if (session && status === 'active') {
      const handleVisibilityChange = () => {
        if (document.visibilityState === 'hidden') {
          recordEvent('tab_switch', { state: 'hidden' });
        } else {
          recordEvent('window_focus', { state: 'visible' });
        }
      };

      const handleBlur = () => recordEvent('window_blur');
      const handleFocus = () => recordEvent('window_focus');

      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('blur', handleBlur);
      window.addEventListener('focus', handleFocus);

      return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('blur', handleBlur);
        window.removeEventListener('focus', handleFocus);
      };
    }
  }, [session, status, recordEvent]);

  const startSession = async (examId, attemptId, permissions) => {
    const res = await api.post('/proctoring/session/start', {
      examId,
      attemptId,
      permissions,
      deviceInfo: {
        browser: navigator.userAgent,
        screenResolution: `${window.innerWidth}x${window.innerHeight}`,
      },
    });
    const sessionData = res?.data?.data ?? null;
    sessionRef.current = sessionData;
    setSession(sessionData);
    setStatus('active');
    return sessionData;
  };

  const value = {
    session,
    config,
    warnings,
    status,
    startSession,
    recordEvent,
  };

  return <ProctoringContext.Provider value={value}>{children}</ProctoringContext.Provider>;
};
