import React, { createContext, useContext, useState, useCallback } from 'react';
import { aiApi } from '../services/aiApi';

const AiContext = createContext(null);

export const AiProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await aiApi.getConversations();
      setConversations(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const loadConversation = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await aiApi.getConversationDetails(id);
      setMessages(Array.isArray(res?.data?.data) ? res.data.data : []);
      setActiveConversation(id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const sendMessage = async (content, contextData = {}) => {
    
    const tempId = Date.now().toString();
    setMessages(prev => [...prev, { _id: tempId, role: 'user', content }]);

    try {
      const res = await aiApi.sendMessage({
        content,
        conversationId: activeConversation,
        ...contextData
      });
      
      const { conversationId, message } = res.data.data;
      
      if (!activeConversation) {
        setActiveConversation(conversationId);
        fetchConversations();
      }
      
      setMessages(prev => prev.map(m => m._id === tempId ? { ...m, _id: 'saved' } : m).concat(message));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AiContext.Provider value={{
      conversations, activeConversation, messages, loading,
      fetchConversations, loadConversation, sendMessage, setActiveConversation, setMessages
    }}>
      {children}
    </AiContext.Provider>
  );
};

export const useAi = () => useContext(AiContext);
