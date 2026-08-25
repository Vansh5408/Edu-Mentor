import React, { createContext, useContext, useState, useEffect } from 'react';
import { privacyApi } from '../services/privacyApi';

const PrivacyContext = createContext();

export const usePrivacy = () => useContext(PrivacyContext);

export const PrivacyProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [complianceMetrics, setComplianceMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await privacyApi.getProfile();
      setProfile(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load privacy profile');
    } finally {
      setLoading(false);
    }
  };

  const updateConsent = async (policyId, consentType, status) => {
    try {
      await privacyApi.createConsent({ policyId, consentType, status });
      await fetchProfile(); 
    } catch (err) {
      console.error(err);
    }
  };

  const createRequest = async (requestType, details) => {
    try {
      await privacyApi.createRequest({ requestType, details });
      await fetchRequests();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await privacyApi.getRequests();
      setRequests(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchComplianceMetrics = async () => {
    try {
      const res = await privacyApi.getComplianceDashboard();
      setComplianceMetrics(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await privacyApi.getAuditLogs();
      setAuditLogs(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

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
