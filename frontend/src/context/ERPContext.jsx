import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

const ERPContext = createContext(null);

export const useERP = () => {
  const context = useContext(ERPContext);
  if (!context) throw new Error('useERP must be used within ERPProvider');
  return context;
};

export const ERPProvider = ({ children }) => {
  const [studentProfile, setStudentProfile] = useState(null);
  const [attendance] = useState([]);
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
      setStudentProfile(res?.data?.data ?? null);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch student profile')); }
    finally { setLoading(false); }
  }, []);

  const fetchTimetable = useCallback(async (className, section) => {
    try {
      const res = await api.get('/erp/timetable', { params: { class: className, section } });
      setTimetable(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch timetable')); }
  }, []);

  const fetchCalendar = useCallback(async () => {
    try {
      const res = await api.get('/erp/calendar');
      setCalendar(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch calendar')); }
  }, []);

  const fetchFees = useCallback(async () => {
    try {
      const res = await api.get('/erp/fees');
      setFees(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch fees')); }
  }, []);

  const fetchAnnouncements = useCallback(async () => {
    try {
      const res = await api.get('/erp/announcements');
      setAnnouncements(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch announcements')); }
  }, []);

  const markAttendance = async (data) => {
    try {
      const res = await api.post('/erp/attendance', data);
      return res.data;
    } catch (err) { setError(extractApiError(err, 'Failed to mark attendance')); throw err; }
  };

  const scheduleMeeting = async (data) => {
    try {
      const res = await api.post('/erp/meetings', data);
      return res.data;
    } catch (err) { setError(extractApiError(err, 'Failed to schedule meeting')); throw err; }
  };

  const value = {
    studentProfile, attendance, timetable, calendar, fees, announcements,
    loading, error,
    fetchStudentProfile, fetchTimetable, fetchCalendar, fetchFees, fetchAnnouncements,
    markAttendance, scheduleMeeting
  };

  return <ERPContext.Provider value={value}>{children}</ERPContext.Provider>;
};
