import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";

const GamificationContext = createContext(null);

export const useGamification = () => {
  const context = useContext(GamificationContext);
  if (!context) throw new Error('useGamification must be used within GamificationProvider');
  return context;
};

export const GamificationProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [streak, setStreak] = useState(null);
  const [badges, setBadges] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [rewards, setRewards] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/gamification/profile');
      setProfile(res?.data?.data?.profile ?? null);
      setStreak(res?.data?.data?.streak ?? null);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const fetchBadges = useCallback(async () => {
    try {
      const res = await api.get('/gamification/badges');
      setBadges(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchLeaderboard = useCallback(async (type = 'global') => {
    try {
      const res = await api.get(`/gamification/leaderboard?type=${type}`);
      setLeaderboard(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchRewards = useCallback(async () => {
    try {
      const res = await api.get('/gamification/rewards');
      setRewards(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const redeemReward = async (rewardId) => {
    try {
      const res = await api.post('/gamification/rewards/redeem', { rewardId });
      
      await fetchProfile();
      return res.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const simulateXPEvent = async (actionType) => {
    try {
      const res = await api.post('/gamification/xp', { actionType });
      await fetchProfile();
      return res.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const value = {
    profile, streak, badges, leaderboard, rewards,
    loading, error,
    fetchProfile, fetchBadges, fetchLeaderboard, fetchRewards, redeemReward, simulateXPEvent
  };

  return <GamificationContext.Provider value={value}>{children}</GamificationContext.Provider>;
};
