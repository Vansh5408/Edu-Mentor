import React, { createContext, useContext, useState, useCallback } from 'react';
import { gamificationApi } from '../services/gamificationApi';

const GamificationContext = createContext(null);

export const GamificationProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gamificationApi.getProfile();
      setProfile(res?.data?.data ?? null);
    } catch (err) {
      console.error('Failed to fetch gamification profile', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gamificationApi.getLeaderboard(10);
      const list = res?.data?.data ?? [];
      setLeaderboard(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to fetch leaderboard', err);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <GamificationContext.Provider
      value={{
        profile,
        leaderboard,
        loading,
        fetchProfile,
        fetchLeaderboard,
      }}
    >
      {children}
    </GamificationContext.Provider>
  );
};

export const useGamification = () => useContext(GamificationContext);
