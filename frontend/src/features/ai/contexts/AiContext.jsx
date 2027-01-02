import React, { createContext, useContext, useState, useCallback } from 'react';
import { aiApi } from '../services/aiApi';

const AiContext = createContext(null);

const createTempId = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `temp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const AiProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await aiApi.getConversations();
      setConversations(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Failed to load conversations.');
    }
  }, []);

  const loadConversation = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const res = await aiApi.getConversationDetails(id);
      const data = res?.data?.data;
      setMessages(Array.isArray(data) ? data : (Array.isArray(data?.messages) ? data.messages : []));
      setActiveConversation(id);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Failed to load conversation.');
    } finally {
      setLoading(false);
    }
  }, []);

  const sendMessage = async (content, contextData = {}) => {
    if (sending) return;
    const tempId = createTempId();
    setSending(true);
    setError(null);
    setMessages(prev => [...prev, { _id: tempId, role: 'user', content }]);

    try {
      const res = await aiApi.sendMessage({
        content,
        conversationId: activeConversation,
        ...contextData
      });

      const payload = res?.data?.data;
      if (!payload || typeof payload !== 'object') {
        throw new Error('Unexpected response from AI service.');
      }

      const { conversationId, message, userMessage } = payload;

      if (!activeConversation && conversationId) {
        setActiveConversation(conversationId);
        fetchConversations();
      }

      setMessages(prev => {
        const updated = prev.map(m => {
          if (m._id !== tempId) return m;
          if (userMessage && typeof userMessage === 'object' && userMessage._id) return userMessage;
          return { ...m, _id: `user-${tempId}` };
        });
        if (message && typeof message === 'object' && message.role) {
          return [...updated, message];
        }
        return updated;
      });
    } catch (err) {
      console.error(err);
      setMessages(prev => prev.filter(m => m._id !== tempId));
      setError(err.response?.data?.message || err.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <AiContext.Provider value={{
      conversations, activeConversation, messages, loading, sending, error,
      fetchConversations, loadConversation, sendMessage, setActiveConversation, setMessages, setError
    }}>
      {children}
    </AiContext.Provider>
  );
};

export const useAi = () => useContext(AiContext);
