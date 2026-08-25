import React, { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const TeacherProctorDashboard = ({ examId }) => {
  const [activeSessions, setActiveSessions] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
      
      const token = localStorage.getItem('accessToken');
      const socketURL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      
      socketRef.current = io(`${socketURL}/proctoring`, { auth: { token } });

      socketRef.current.on('connect', () => {
          socketRef.current.emit('monitor_exam', examId);
      });

      socketRef.current.on('student_event', (payload) => {
          
          setActiveSessions(prev => {
              const exists = prev.find(s => s.studentId === payload.studentId);
              if (exists) {
                  return prev.map(s => s.studentId === payload.studentId 
                      ? { ...s, lastEvent: payload.event.eventType, updatedAt: new Date() }
                      : s
                  );
              }
              return [...prev, { 
                  studentId: payload.studentId, 
                  sessionId: payload.sessionId, 
                  lastEvent: payload.event.eventType,
                  updatedAt: new Date()
              }];
          });
      });

      return () => {
          socketRef.current.disconnect();
      };
  }, [examId]);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Live Proctoring Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeSessions.length === 0 ? (
              <p className="text-gray-500">No students are currently active in this exam.</p>
          ) : (
              activeSessions.map(session => (
                  <div key={session.studentId} className="bg-white p-4 rounded-lg shadow border border-gray-200">
                      <div className="flex justify-between items-center mb-2">
                          <h3 className="font-semibold text-lg">Student {session.studentId.substring(0,6)}</h3>
                          <span className={`h-3 w-3 rounded-full ${session.lastEvent === 'network_offline' ? 'bg-red-500' : 'bg-green-500'}`}></span>
                      </div>
                      <p className="text-sm text-gray-600">Last Event: <span className="font-medium text-gray-900">{session.lastEvent}</span></p>
                      <p className="text-xs text-gray-400 mt-2">Updated: {session.updatedAt.toLocaleTimeString()}</p>
                      
                      {session.lastEvent === 'tab_switch' && (
                          <div className="mt-3 p-2 bg-yellow-100 text-yellow-800 text-xs rounded border border-yellow-200">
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
