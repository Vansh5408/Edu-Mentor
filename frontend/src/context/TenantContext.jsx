import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from "../services/apiClient";
import { useAuth } from "../contexts/AuthContext";
import { extractApiError, hasAllowedRole } from "../utils/roleUtils";

const TenantContext = createContext(null);

export const useTenant = () => {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};

export const TenantProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [tenant, setTenant] = useState(null);
  const [settings, setSettings] = useState(null);
  const [theme, setTheme] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(false);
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
        if (theme.primaryColor) {
          document.documentElement.style.setProperty('--tenant-primary', theme.primaryColor);
        }
        if (theme.secondaryColor) {
          document.documentElement.style.setProperty('--tenant-secondary', theme.secondaryColor);
        }
        if (theme.fonts?.heading) {
          document.documentElement.style.setProperty('--font-heading', theme.fonts.heading);
        }
      }
    } catch (err) {
      setError(extractApiError(err, 'Error fetching tenant configuration'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && hasAllowedRole(user?.role, ['Admin', 'Super Admin', 'Institute Owner'])) {
      fetchTenantContext();
    }
  }, [isAuthenticated, user?.role, fetchTenantContext]);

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
