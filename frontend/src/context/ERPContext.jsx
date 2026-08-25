import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { useAuth } from "../contexts/AuthContext";

const ERPContext = createContext(null);

export const useERP = () => {
  const context = useContext(ERPContext);
  if (!context) throw new Error('useERP must be used within ERPProvider');
  return context;
};

export const ERPProvider = ({ children }) => {
  const { user } = useAuth();
  const [studentProfile, setStudentProfile] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [calendar, setCalendar] = useState([]);
  const [fees, setFees] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStudentProfile = useCallback(async (studentId) => {
    setLoading(true);
    try {
      const res = await api.get(`/erp/students/profile/${studentId}`);
      setStudentProfile(res.data.data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const fetchTimetable = useCallback(async (className, section) => {
    try {
      const res = await api.get(`/erp/timetable?class=${className}&section=${section}`);
      setTimetable(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchCalendar = useCallback(async () => {
    try {
      const res = await api.get('/erp/calendar');
      setCalendar(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchFees = useCallback(async () => {
    try {
      const res = await api.get('/erp/fees');
      setFees(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchAnnouncements = useCallback(async () => {
    try {
      const res = await api.get('/erp/announcements');
      setAnnouncements(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const markAttendance = async (data) => {
    try {
      const res = await api.post('/erp/attendance', data);
      return res.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const scheduleMeeting = async (data) => {
    try {
      const res = await api.post('/erp/meetings', data);
      return res.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const value = {
    studentProfile, attendance, timetable, calendar, fees, announcements,
    loading, error,
    fetchStudentProfile, fetchTimetable, fetchCalendar, fetchFees, fetchAnnouncements,
    markAttendance, scheduleMeeting
  };

  return <ERPContext.Provider value={value}>{children}</ERPContext.Provider>;
};
