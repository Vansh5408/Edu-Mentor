import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

const CommunicationContext = createContext(null);

export const useCommunication = () => {
  const context = useContext(CommunicationContext);
  if (!context) throw new Error('useCommunication must be used within CommunicationProvider');
  return context;
};

export const CommunicationProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);

  const [activeMeeting, setActiveMeeting] = useState(null);
  const [participants] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchConversations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/communication/chat/conversations');
      setConversations(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch conversations')); }
    finally { setLoading(false); }
  }, []);

  const loadConversation = useCallback(async (conversationId) => {
    try {
      const res = await api.get(`/communication/chat/messages/${conversationId}`);
      setMessages(Array.isArray(res?.data?.data) ? res.data.data : []);
      const convo = conversations.find((c) => c._id === conversationId) || null;
      setActiveConversation(convo);
    } catch (err) { setError(extractApiError(err, 'Failed to load conversation')); }
  }, [conversations]);

  const sendMessage = async (content, type = 'Text') => {
    if (!activeConversation) return;
    try {
      const res = await api.post('/communication/chat/messages', {
        conversationId: activeConversation._id,
        content,
        type
      });
      const msg = res?.data?.data;
      if (msg) {
        setMessages((prev) => [msg, ...prev]);
      }
    } catch (err) { setError(extractApiError(err, 'Failed to send message')); throw err; }
  };

  const startMeeting = async (classroomId) => {
    try {
      const res = await api.post('/communication/meeting/start', { classroomId });
      const meeting = res?.data?.data ?? null;
      setActiveMeeting(meeting);
      return meeting;
    } catch (err) { setError(extractApiError(err, 'Failed to start meeting')); throw err; }
  };

  const value = {
    conversations, activeConversation, messages, activeMeeting, participants,
    loading, error,
    fetchConversations, loadConversation, sendMessage, startMeeting
  };

  return <CommunicationContext.Provider value={value}>{children}</CommunicationContext.Provider>;
};
