import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

const unwrapAuthUser = (res) => res?.data?.user || res?.user || null;
const unwrapAccessToken = (res) => res?.data?.accessToken || res?.accessToken || null;

const isAuthRejection = (error) => {
  const status = error?.response?.status;
  return status === 401 || status === 403;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('accessToken'));
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('accessToken')));

  const clearSession = useCallback(() => {
    localStorage.removeItem('accessToken');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem('accessToken');
    if (!storedToken) {
      setUser(null);
      setToken(null);
      return null;
    }
    try {
      const res = await authService.getMe();
      const profile = unwrapAuthUser(res);
      if (profile) {
        setToken(localStorage.getItem('accessToken'));
        setUser(profile);
      } else {
        clearSession();
      }
      return profile;
    } catch (error) {
      if (isAuthRejection(error)) {
        clearSession();
      }
      return null;
    }
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      const storedToken = localStorage.getItem('accessToken');
      if (!storedToken) {
        if (active) setLoading(false);
        return;
      }
      try {
        const res = await authService.getMe();
        if (active) {
          const profile = unwrapAuthUser(res);
          if (profile) {
            setToken(localStorage.getItem('accessToken'));
            setUser(profile);
          } else {
            clearSession();
          }
        }
      } catch (error) {
        if (active && isAuthRejection(error)) {
          clearSession();
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    initAuth();

    const handleExpired = () => clearSession();
    const handleRefreshed = (event) => {
      if (event.detail?.token) setToken(event.detail.token);
    };

    window.addEventListener('auth:expired', handleExpired);
    window.addEventListener('auth:refreshed', handleRefreshed);

    return () => {
      active = false;
      window.removeEventListener('auth:expired', handleExpired);
      window.removeEventListener('auth:refreshed', handleRefreshed);
    };
  }, [clearSession]);

  const login = useCallback(async (email, password, role) => {
    const res = await authService.login(email, password, role);
    const accessToken = unwrapAccessToken(res);
    const userData = unwrapAuthUser(res);

    if (accessToken) {
      localStorage.setItem('accessToken', accessToken);
      setToken(accessToken);
    }
    setUser(userData);
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if server logout fails or token already expired
    } finally {
      clearSession();
    }
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        login,
        logout,
        refreshUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
