import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import api from "../services/apiClient";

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
      setConversations(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const loadConversation = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await api.get(`/ai/conversations/${id}`);
      setActiveConversation(res.data.data);
      setMessages(res.data.data.messages || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const sendMessage = async (messageText, contextData = {}) => {
    
    const tempUserMsg = { role: 'user', content: messageText, _id: Date.now().toString() };
    setMessages(prev => [...prev, tempUserMsg]);
    setIsStreaming(true);

    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://localhost:5000/api/v1/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: messageText,
          conversationId: activeConversation?._id,
          contextData
        })
      });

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
      setPrompts(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const value = {
    conversations, activeConversation, messages, isStreaming,
    prompts, workflows, loading, error,
    fetchConversations, loadConversation, sendMessage, fetchPrompts
  };

  return <AICopilotContext.Provider value={value}>{children}</AICopilotContext.Provider>;
};
