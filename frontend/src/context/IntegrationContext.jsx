import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";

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
      setApps(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const createApp = async (data) => {
    try {
      const res = await api.post('/developer/apps', data);
      setApps([...apps, res.data.data]);
      return res.data.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const fetchApiKeys = useCallback(async () => {
    try {
      const res = await api.get('/developer/api-keys');
      setApiKeys(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const generateApiKey = async (data) => {
    try {
      const res = await api.post('/developer/api-keys', data);
      setApiKeys([...apiKeys, res.data.data]);
      return res.data.data; 
    } catch (err) { setError(err.message); throw err; }
  };

  const revokeApiKey = async (id) => {
    try {
      await api.delete(`/developer/api-keys/${id}`);
      setApiKeys(apiKeys.filter(k => k._id !== id));
    } catch (err) { setError(err.message); throw err; }
  };

  const fetchWebhooks = useCallback(async () => {
    try {
      const res = await api.get('/developer/webhooks');
      setWebhooks(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const createWebhook = async (data) => {
    try {
      const res = await api.post('/developer/webhooks', data);
      setWebhooks([...webhooks, res.data.data]);
      return res.data.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const fetchPlugins = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/developer/plugins');
      setPlugins(res.data.data);
    } catch (err) { setError(err.message); }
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
