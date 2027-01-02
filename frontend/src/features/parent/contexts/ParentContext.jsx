import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { parentApi } from '../services/parentApi';

const ParentContext = createContext(null);

export const ParentProvider = ({ children }) => {
  const [childrenList, setChildrenList] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const selectedChildRef = useRef(null);
  const selectedChildIdRef = useRef(null);
  const [performanceData, setPerformanceData] = useState(null);
  const [performanceLoading, setPerformanceLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    selectedChildRef.current = selectedChild;
    selectedChildIdRef.current = selectedChild?._id || null;
  }, [selectedChild]);

  const handleSelectChild = useCallback(async (child) => {
    if (!child?._id) return;
    selectedChildIdRef.current = child._id;
    setSelectedChild(child);
    setPerformanceData(null);
    setPerformanceLoading(true);
    setError('');
    try {
      const res = await parentApi.getStudentPerformance(child._id);
      if (selectedChildIdRef.current === child._id) {
        setPerformanceData(res?.data?.data ?? null);
      }
    } catch (err) {
      if (selectedChildIdRef.current === child._id) {
        setPerformanceData(null);
        setError(err?.response?.data?.message || err?.message || 'Unable to load student analytics.');
      }
    } finally {
      if (selectedChildIdRef.current === child._id) {
        setPerformanceLoading(false);
      }
    }
  }, []);

  const fetchChildren = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await parentApi.getChildren();
      const list = Array.isArray(res?.data?.data) ? res.data.data : [];
      setChildrenList(list);
      if (list.length > 0 && !selectedChildRef.current) {
        await handleSelectChild(list[0]);
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Unable to load linked students.');
    } finally {
      setLoading(false);
    }
  }, [handleSelectChild]);

  const linkChild = async (email, relationType) => {
    setError('');
    try {
      await parentApi.linkStudent({ studentEmail: email, relationType });
      await fetchChildren();
      return true;
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Error linking child.');
      throw err;
    }
  };

  return (
    <ParentContext.Provider value={{
      childrenList,
      selectedChild,
      performanceData,
      performanceLoading,
      loading,
      error,
      fetchChildren,
      handleSelectChild,
      linkChild,
    }}>
      {children}
    </ParentContext.Provider>
  );
};

export const useParent = () => useContext(ParentContext);
