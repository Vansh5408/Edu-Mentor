import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from "../services/apiClient";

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
  const [participants, setParticipants] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchConversations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/communication/chat/conversations');
      setConversations(res.data.data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const loadConversation = useCallback(async (conversationId) => {
    try {
      const res = await api.get(`/communication/chat/messages/${conversationId}`);
      setMessages(res.data.data);
      const convo = conversations.find(c => c._id === conversationId);
      setActiveConversation(convo);
    } catch (err) { setError(err.message); }
  }, [conversations]);

  const sendMessage = async (content, type = 'Text') => {
    if (!activeConversation) return;
    try {
      const res = await api.post('/communication/chat/messages', {
        conversationId: activeConversation._id,
        content,
        type
      });
      
      setMessages([res.data.data, ...messages]);
    } catch (err) { setError(err.message); throw err; }
  };

  const startMeeting = async (classroomId) => {
    try {
      const res = await api.post('/communication/meeting/start', { classroomId });
      setActiveMeeting(res.data.data);
      
      return res.data.data;
    } catch (err) { setError(err.message); throw err; }
  };

  
  useEffect(() => {
    console.log('[Socket] Connecting to Real-Time Communication Server...');
    
    return () => console.log('[Socket] Disconnecting...');
  }, []);

  const value = {
    conversations, activeConversation, messages, activeMeeting, participants,
    loading, error,
    fetchConversations, loadConversation, sendMessage, startMeeting
  };

  return <CommunicationContext.Provider value={value}>{children}</CommunicationContext.Provider>;
};
