import React, { createContext, useContext, useState, useCallback } from 'react';
import { privacyApi } from '../services/privacyApi';
import { extractApiError } from '../utils/roleUtils';

const PrivacyContext = createContext();

export const usePrivacy = () => useContext(PrivacyContext);

export const PrivacyProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [complianceMetrics, setComplianceMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await privacyApi.getProfile();
      setProfile(res?.data ?? null);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load privacy profile'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRequests = useCallback(async () => {
    try {
      const res = await privacyApi.getRequests();
      setRequests(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const updateConsent = useCallback(async (policyId, consentType, status) => {
    try {
      await privacyApi.createConsent({ policyId, consentType, status });
      await fetchProfile(); 
    } catch (err) {
      console.error(err);
    }
  }, [fetchProfile]);

  const createRequest = useCallback(async (requestType, details) => {
    try {
      await privacyApi.createRequest({ requestType, details });
      await fetchRequests();
    } catch (err) {
      console.error(err);
    }
  }, [fetchRequests]);

  const fetchComplianceMetrics = useCallback(async () => {
    try {
      const res = await privacyApi.getComplianceDashboard();
      setComplianceMetrics(res?.data ?? null);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchAuditLogs = useCallback(async () => {
    try {
      const res = await privacyApi.getAuditLogs();
      setAuditLogs(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  return (
    <PrivacyContext.Provider value={{
      profile,
      requests,
      auditLogs,
      complianceMetrics,
      loading,
      error,
      fetchProfile,
      updateConsent,
      createRequest,
      fetchRequests,
      fetchComplianceMetrics,
      fetchAuditLogs
    }}>
      {children}
    </PrivacyContext.Provider>
  );
};
