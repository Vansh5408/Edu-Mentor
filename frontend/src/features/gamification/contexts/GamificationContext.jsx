import React, { createContext, useContext, useState, useEffect } from 'react';
import { gamificationApi } from '../services/gamificationApi';

const GamificationContext = createContext(null);

export const GamificationProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchProfile = async () => {
    try {
      const res = await gamificationApi.getProfile();
      setProfile(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await gamificationApi.getLeaderboard(10);
      setLeaderboard(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const testTriggerXP = async (actionType) => {
    try {
      await gamificationApi.testAwardXP(actionType);
      await fetchProfile();
    } catch (err) {
      console.error('Test trigger failed', err);
    }
  };

  return (
    <GamificationContext.Provider value={{
      profile, leaderboard, loading, fetchProfile, fetchLeaderboard, testTriggerXP
    }}>
      {children}
    </GamificationContext.Provider>
  );
};

export const useGamification = () => useContext(GamificationContext);
