import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { parentApi } from '../services/parentApi';

const ParentContext = createContext(null);

export const ParentProvider = ({ children }) => {
  const [childrenList, setChildrenList] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const selectedChildRef = useRef(null);
  selectedChildRef.current = selectedChild;
  const [performanceData, setPerformanceData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSelectChild = useCallback(async (child) => {
    setSelectedChild(child);
    try {
      const res = await parentApi.getStudentPerformance(child._id);
      setPerformanceData(res?.data?.data ?? null);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchChildren = useCallback(async () => {
    setLoading(true);
    try {
      const res = await parentApi.getChildren();
      const list = Array.isArray(res?.data?.data) ? res.data.data : [];
      setChildrenList(list);
      if (list.length > 0 && !selectedChildRef.current) {
        handleSelectChild(list[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [handleSelectChild]);

  const linkChild = async (email, relationType) => {
    try {
      await parentApi.linkStudent({ studentEmail: email, relationType });
      fetchChildren();
      return true;
    } catch (err) {
      throw err;
    }
  };

  return (
    <ParentContext.Provider value={{
      childrenList, selectedChild, performanceData, loading,
      fetchChildren, handleSelectChild, linkChild
    }}>
      {children}
    </ParentContext.Provider>
  );
};

export const useParent = () => useContext(ParentContext);
