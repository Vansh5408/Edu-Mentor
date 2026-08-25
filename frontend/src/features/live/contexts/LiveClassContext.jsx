import React, { createContext, useContext, useState } from 'react';
import { liveClassApi } from '../services/liveClassApi';

const LiveClassContext = createContext(null);

export const LiveClassProvider = ({ children }) => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const res = await liveClassApi.getLiveClasses();
      setClasses(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createClass = async (data) => {
    try {
      const res = await liveClassApi.createLiveClass(data);
      setClasses(prev => [...prev, res.data.data]);
      return res.data.data;
    } catch (err) {
      throw err;
    }
  };

  return (
    <LiveClassContext.Provider value={{
      classes, loading, fetchClasses, createClass
    }}>
      {children}
    </LiveClassContext.Provider>
  );
};

export const useLiveClasses = () => useContext(LiveClassContext);
