import React, { createContext, useContext, useState } from 'react';
import { assignmentApi } from '../services/assignmentApi';

const AssignmentContext = createContext(null);

export const AssignmentProvider = ({ children }) => {
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchStudentAssignments = async () => {
    setLoading(true);
    try {
      const res = await assignmentApi.getStudentAssignments();
      setAssignments(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const fetchStudentSubmissions = async () => {
    setLoading(true);
    try {
      const res = await assignmentApi.getStudentSubmissions();
      setSubmissions(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeacherAssignments = async () => {
    setLoading(true);
    try {
      const res = await assignmentApi.getTeacherAssignments();
      setAssignments(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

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
