import React, { createContext, useContext, useState } from 'react';
import { parentApi } from '../services/parentApi';

const ParentContext = createContext(null);

export const ParentProvider = ({ children }) => {
  const [childrenList, setChildrenList] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [performanceData, setPerformanceData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchChildren = async () => {
    setLoading(true);
    try {
      const res = await parentApi.getChildren();
      setChildrenList(res.data.data);
      if (res.data.data.length > 0 && !selectedChild) {
        handleSelectChild(res.data.data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectChild = async (child) => {
    setSelectedChild(child);
    try {
      const res = await parentApi.getStudentPerformance(child._id);
      setPerformanceData(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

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
