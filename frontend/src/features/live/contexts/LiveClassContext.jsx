import React, { createContext, useContext, useState, useCallback } from 'react';
import { liveClassApi } from '../services/liveClassApi';

const LiveClassContext = createContext(null);

export const LiveClassProvider = ({ children }) => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await liveClassApi.getLiveClasses();
      setClasses(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createClass = useCallback(async (data) => {
    const res = await liveClassApi.createLiveClass(data);
    const created = res?.data?.data;
    if (created) {
      setClasses(prev => [...prev, created]);
    }
    return created;
  }, []);

  return (
    <LiveClassContext.Provider value={{
      classes, loading, fetchClasses, createClass
    }}>
      {children}
    </LiveClassContext.Provider>
  );
};

export const useLiveClasses = () => useContext(LiveClassContext);
