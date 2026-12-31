import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from "../services/apiClient";

const TenantContext = createContext(null);

export const useTenant = () => {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};

export const TenantProvider = ({ children }) => {
  const [tenant, setTenant] = useState(null);
  const [settings, setSettings] = useState(null);
  const [theme, setTheme] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTenantContext = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await api.get('/tenant/settings');
      const payload = res?.data?.data || {};
      const { tenant = null, settings = null, theme = null, subscription = null } = payload;

      setTenant(tenant);
      setSettings(settings);
      setTheme(theme);
      setSubscription(subscription);

      if (theme) {
        document.documentElement.style.setProperty('--color-primary', theme.primaryColor || '#0f172a');
        document.documentElement.style.setProperty('--color-secondary', theme.secondaryColor || '#3b82f6');

        if (theme.fonts?.heading) {
          document.documentElement.style.setProperty('--font-heading', theme.fonts.heading);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching tenant configuration');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTenantContext();
  }, [fetchTenantContext]);

  const value = {
    tenant,
    settings,
    theme,
    subscription,
    loading,
    error,
    refreshTenant: fetchTenantContext
  };

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
};
