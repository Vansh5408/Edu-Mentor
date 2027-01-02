import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

const SupportContext = createContext(null);

export const useSupport = () => {
  const context = useContext(SupportContext);
  if (!context) throw new Error('useSupport must be used within SupportProvider');
  return context;
};

export const SupportProvider = ({ children }) => {
  const [tickets, setTickets] = useState([]);
  const [activeTicketData, setActiveTicketData] = useState(null);
  const [knowledgeBase, setKnowledgeBase] = useState([]);
  const [healthScore, setHealthScore] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/support/tickets');
      setTickets(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch tickets')); }
    finally { setLoading(false); }
  }, []);

  const createTicket = async (ticketData) => {
    setLoading(true);
    try {
      await api.post('/support/tickets', ticketData);
      await fetchTickets();
    } catch (err) { setError(extractApiError(err, 'Failed to create ticket')); throw err; }
    finally { setLoading(false); }
  };

  const getTicketDetails = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await api.get(`/support/tickets/${id}`);
      setActiveTicketData(res?.data?.data ?? null);
    } catch (err) { setError(extractApiError(err, 'Failed to load ticket details')); throw err; }
    finally { setLoading(false); }
  }, []);

  const replyTicket = async (ticketId, message, isInternalNote = false) => {
    setLoading(true);
    try {
      await api.post('/support/messages', { ticketId, message, isInternalNote });
      await getTicketDetails(ticketId);
    } catch (err) { setError(extractApiError(err, 'Failed to send reply')); throw err; }
    finally { setLoading(false); }
  };

  const updateStatus = async (ticketId, status) => {
    setLoading(true);
    try {
      await api.put(`/support/status/${ticketId}`, { status });
      await fetchTickets();
      if (activeTicketData?.ticket?._id === ticketId) {
        await getTicketDetails(ticketId);
      }
    } catch (err) { setError(extractApiError(err, 'Failed to update ticket status')); throw err; }
    finally { setLoading(false); }
  };

  const fetchHealthScore = useCallback(async () => {
    try {
      const res = await api.get('/support/health');
      setHealthScore(res?.data?.data ?? null);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch health score')); }
  }, []);

  const fetchKnowledgeBase = useCallback(async () => {
    try {
      const res = await api.get('/support/knowledge');
      setKnowledgeBase(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch knowledge base')); }
  }, []);

  const value = {
    tickets, activeTicketData, knowledgeBase, healthScore,
    loading, error,
    fetchTickets, createTicket, getTicketDetails, replyTicket, updateStatus,
    fetchHealthScore, fetchKnowledgeBase
  };

  return <SupportContext.Provider value={value}>{children}</SupportContext.Provider>;
};
