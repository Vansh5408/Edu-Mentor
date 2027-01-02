import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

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
    } catch (err) { setError(extractApiError(err, 'Failed to fetch gamification profile')); }
    finally { setLoading(false); }
  }, []);

  const fetchBadges = useCallback(async () => {
    try {
      const res = await api.get('/gamification/badges');
      setBadges(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch badges')); }
  }, []);

  const fetchLeaderboard = useCallback(async (type = 'global') => {
    try {
      const res = await api.get('/gamification/leaderboard', { params: { type } });
      setLeaderboard(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch leaderboard')); }
  }, []);

  const fetchRewards = useCallback(async () => {
    try {
      const res = await api.get('/gamification/rewards');
      setRewards(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch rewards')); }
  }, []);

  const redeemReward = async (rewardId) => {
    try {
      const res = await api.post('/gamification/rewards/redeem', { rewardId });
      await fetchProfile();
      return res.data;
    } catch (err) { setError(extractApiError(err, 'Failed to redeem reward')); throw err; }
  };

  const simulateXPEvent = async (actionType) => {
    try {
      const res = await api.post('/gamification/xp', { actionType });
      await fetchProfile();
      return res.data;
    } catch (err) { setError(extractApiError(err, 'Failed to trigger XP event')); throw err; }
  };

  const value = {
    profile, streak, badges, leaderboard, rewards,
    loading, error,
    fetchProfile, fetchBadges, fetchLeaderboard, fetchRewards, redeemReward, simulateXPEvent
  };

  return <GamificationContext.Provider value={value}>{children}</GamificationContext.Provider>;
};
