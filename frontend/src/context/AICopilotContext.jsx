import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import api, { API_BASE_URL } from "../services/apiClient";

const AICopilotContext = createContext(null);

export const useAICopilot = () => {
  const context = useContext(AICopilotContext);
  if (!context) throw new Error('useAICopilot must be used within AICopilotProvider');
  return context;
};

export const AICopilotProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  
  const [prompts, setPrompts] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await api.get('/ai/conversations');
      setConversations(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(err.message); }
  }, []);

  const loadConversation = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await api.get(`/ai/conversations/${id}`);
      const convo = res?.data?.data || null;
      setActiveConversation(convo);
      setMessages(Array.isArray(convo?.messages) ? convo.messages : []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const sendMessage = async (messageText, contextData = {}) => {
    
    const tempUserMsg = { role: 'user', content: messageText, _id: Date.now().toString() };
    setMessages(prev => [...prev, tempUserMsg]);
    setIsStreaming(true);

    try {
      const token = localStorage.getItem('accessToken');
      
      const response = await fetch(`${API_BASE_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          message: messageText,
          conversationId: activeConversation?._id,
          contextData
        })
      });

      if (!response.ok || !response.body) {
        throw new Error(`AI chat request failed (${response.status})`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let aiResponseText = '';
      
      // Setup temporary AI message block
      const tempAiMsgId = 'ai_' + Date.now().toString();
      setMessages(prev => [...prev, { role: 'assistant', content: '', _id: tempAiMsgId }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunkStr = decoder.decode(value, { stream: true });
        const events = chunkStr.split('\n\n').filter(Boolean);
        
        for (let ev of events) {
          if (ev.startsWith('data: ')) {
            const dataStr = ev.substring(6);
            try {
              const data = JSON.parse(dataStr);
              if (data._done) {
                 if (!activeConversation) fetchConversations(); 
                 break;
              }
              if (data.error) {
                 throw new Error(data.error);
              }
              
              aiResponseText += data.chunk;
              
              
              setMessages(prev => prev.map(msg => 
                msg._id === tempAiMsgId ? { ...msg, content: aiResponseText } : msg
              ));
              
            } catch (e) {
              console.error("Parse error stream", e);
            }
          }
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsStreaming(false);
    }
  };

  const fetchPrompts = useCallback(async () => {
    try {
      const res = await api.get('/ai/prompts');
      setPrompts(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(err.message); }
  }, []);

  const value = {
    conversations, activeConversation, messages, isStreaming,
    prompts, workflows, loading, error,
    fetchConversations, loadConversation, sendMessage, fetchPrompts
  };

  return <AICopilotContext.Provider value={value}>{children}</AICopilotContext.Provider>;
};
