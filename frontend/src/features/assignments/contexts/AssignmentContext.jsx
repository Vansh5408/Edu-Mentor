import React, { createContext, useContext, useState, useCallback } from 'react';
import { assignmentApi } from '../services/assignmentApi';

const AssignmentContext = createContext(null);

export const AssignmentProvider = ({ children }) => {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchStudentAssignments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await assignmentApi.getStudentAssignments();
      setAssignments(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);
  
  const fetchStudentSubmissions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await assignmentApi.getStudentSubmissions();
      setSubmissions(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTeacherAssignments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await assignmentApi.getTeacherAssignments();
      setAssignments(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <AssignmentContext.Provider value={{
      assignments, submissions, loading,
      fetchStudentAssignments, fetchStudentSubmissions, fetchTeacherAssignments
    }}>
      {children}
    </AssignmentContext.Provider>
  );
};

export const useAssignments = () => useContext(AssignmentContext);
