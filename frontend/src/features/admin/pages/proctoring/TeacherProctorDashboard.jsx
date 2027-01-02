import React, { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { SOCKET_BASE_URL } from '../../../../services/apiClient';

const TeacherProctorDashboard = ({ examId }) => {
  const [activeSessions, setActiveSessions] = useState([]);
  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState('');
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    const socket = io(`${SOCKET_BASE_URL}/proctoring`, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 3,
    });
    socketRef.current = socket;

    const handleConnect = () => {
      setConnected(true);
      setConnectionError('');
      if (examId) socket.emit('monitor_exam', examId);
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleConnectError = (err) => {
      setConnected(false);
      setConnectionError(err?.message || 'Unable to connect to live proctoring server.');
    };

    const handleStudentEvent = (payload) => {
      if (!payload?.studentId) return;
      setActiveSessions((prev) => {
        const eventType = payload.event?.eventType || 'heartbeat';
        const exists = prev.find((s) => s.studentId === payload.studentId);
        if (exists) {
          return prev.map((s) =>
            s.studentId === payload.studentId
              ? { ...s, lastEvent: eventType, updatedAt: new Date() }
              : s
          );
        }
        return [
          ...prev,
          {
            studentId: payload.studentId,
            sessionId: payload.sessionId,
            lastEvent: eventType,
            updatedAt: new Date(),
          },
        ];
      });
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('student_event', handleStudentEvent);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('student_event', handleStudentEvent);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [examId]);

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Live Proctoring Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Real-time integrity signals for active exam sessions.</p>
        </div>
        <span
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${
            connected ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500' : 'bg-slate-400'}`} />
          {connected ? 'Socket Connected' : 'Standby'}
        </span>
      </div>

      {connectionError && (
        <div className="mb-5 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
          {connectionError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {activeSessions.length === 0 ? (
          <div className="col-span-full bg-white p-10 rounded-2xl border border-slate-200 text-center text-slate-500">
            No students are currently active in this exam.
          </div>
        ) : (
          activeSessions.map((session) => (
            <div key={session.studentId} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-slate-900">Student {String(session.studentId).substring(0, 6)}</h3>
                <span className={`h-3 w-3 rounded-full ${session.lastEvent === 'network_offline' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              </div>
              <p className="text-sm text-slate-600">
                Last Event: <span className="font-semibold text-slate-900">{session.lastEvent}</span>
              </p>
              <p className="text-xs text-slate-400 mt-2">
                Updated: {session.updatedAt instanceof Date ? session.updatedAt.toLocaleTimeString() : '—'}
              </p>

              {session.lastEvent === 'tab_switch' && (
                <div className="mt-3 p-2.5 bg-amber-50 text-amber-800 text-xs rounded-lg border border-amber-200 font-medium">
                  Warning: User switched tabs or lost focus.
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TeacherProctorDashboard;
