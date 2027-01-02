import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

const IntegrationContext = createContext(null);

export const useIntegration = () => {
  const context = useContext(IntegrationContext);
  if (!context) throw new Error('useIntegration must be used within IntegrationProvider');
  return context;
};

export const IntegrationProvider = ({ children }) => {
  const [apps, setApps] = useState([]);
  const [apiKeys, setApiKeys] = useState([]);
  const [webhooks, setWebhooks] = useState([]);
  const [plugins, setPlugins] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchApps = useCallback(async () => {
    try {
      const res = await api.get('/developer/apps');
      setApps(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch apps')); }
  }, []);

  const createApp = async (data) => {
    try {
      const res = await api.post('/developer/apps', data);
      const created = res?.data?.data;
      if (created) setApps((prev) => [...prev, created]);
      return created ?? null;
    } catch (err) { setError(extractApiError(err, 'Failed to create app')); throw err; }
  };

  const fetchApiKeys = useCallback(async () => {
    try {
      const res = await api.get('/developer/api-keys');
      setApiKeys(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch API keys')); }
  }, []);

  const generateApiKey = async (data) => {
    try {
      const res = await api.post('/developer/api-keys', data);
      const created = res?.data?.data;
      if (created) setApiKeys((prev) => [...prev, created]);
      return created ?? null;
    } catch (err) { setError(extractApiError(err, 'Failed to generate API key')); throw err; }
  };

  const revokeApiKey = async (id) => {
    try {
      await api.delete(`/developer/api-keys/${id}`);
      setApiKeys((prev) => prev.filter((k) => k._id !== id));
    } catch (err) { setError(extractApiError(err, 'Failed to revoke API key')); throw err; }
  };

  const fetchWebhooks = useCallback(async () => {
    try {
      const res = await api.get('/developer/webhooks');
      setWebhooks(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch webhooks')); }
  }, []);

  const createWebhook = async (data) => {
    try {
      const res = await api.post('/developer/webhooks', data);
      const created = res?.data?.data;
      if (created) setWebhooks((prev) => [...prev, created]);
      return created ?? null;
    } catch (err) { setError(extractApiError(err, 'Failed to create webhook')); throw err; }
  };

  const fetchPlugins = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/developer/plugins');
      setPlugins(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch plugins')); }
    finally { setLoading(false); }
  }, []);

  const value = {
    apps, apiKeys, webhooks, plugins, loading, error,
    fetchApps, createApp,
    fetchApiKeys, generateApiKey, revokeApiKey,
    fetchWebhooks, createWebhook,
    fetchPlugins
  };

  return <IntegrationContext.Provider value={value}>{children}</IntegrationContext.Provider>;
};
