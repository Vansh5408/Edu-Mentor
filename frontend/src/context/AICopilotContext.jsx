import React, { createContext, useContext, useState, useCallback } from 'react';
import api, { API_BASE_URL } from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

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
  const [workflows] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchConversations = useCallback(async () => {
    try {
      setError(null);
      const res = await api.get('/ai/copilot/conversations');
      setConversations(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to fetch conversations'));
    }
  }, []);

  const loadConversation = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/ai/copilot/conversations/${id}`);
      const convo = res?.data?.data || null;
      setActiveConversation(convo);
      setMessages(Array.isArray(convo?.messages) ? convo.messages : []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load conversation'));
    } finally {
      setLoading(false);
    }
  }, []);

  const sendMessage = async (messageText, contextData = {}) => {
    const trimmed = typeof messageText === 'string' ? messageText.trim() : '';
    if (!trimmed) return;

    const tempUserMsg = { role: 'user', content: trimmed, _id: `user_${Date.now()}` };
    const tempAiMsgId = `ai_${Date.now()}`;
    setMessages((prev) => [...prev, tempUserMsg]);
    setIsStreaming(true);
    setError(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90000);

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE_URL}/ai/copilot/chat`, {
        method: 'POST',
        credentials: 'include',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message: trimmed,
          conversationId: activeConversation?._id,
          contextData,
        }),
      });

      if (!response.ok || !response.body) {
        let serverMessage = `AI chat request failed (${response.status})`;
        try {
          const errJson = await response.json();
          if (errJson?.message) serverMessage = errJson.message;
        } catch {
          // Non-JSON error body
        }
        throw new Error(serverMessage);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let aiResponseText = '';
      let streamError = null;
      let streamDone = false;

      setMessages((prev) => [...prev, { role: 'assistant', content: '', _id: tempAiMsgId }]);

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const ev of events) {
          const line = ev
            .split(/\r?\n/)
            .find((l) => l.startsWith('data: '));
          if (!line) continue;

          const dataStr = line.slice(6).trim();
          if (!dataStr) continue;

          let data;
          try {
            data = JSON.parse(dataStr);
          } catch (parseErr) {
            console.error('Parse error stream', parseErr);
            continue;
          }

          if (data.error) {
            streamError = typeof data.error === 'string' ? data.error : 'AI stream failed';
            streamDone = true;
            break;
          }
          if (data._done) {
            if (!activeConversation) fetchConversations();
            streamDone = true;
            break;
          }
          if (typeof data.chunk === 'string') {
            aiResponseText += data.chunk;
            setMessages((prev) =>
              prev.map((msg) =>
                msg._id === tempAiMsgId ? { ...msg, content: aiResponseText } : msg
              )
            );
          }
        }
      }

      if (streamError) {
        throw new Error(streamError);
      }
    } catch (err) {
      const msg =
        err?.name === 'AbortError'
          ? 'AI response timed out. Please try again.'
          : extractApiError(err, 'Failed to send message');
      setError(msg);
      setMessages((prev) => prev.filter((m) => m._id !== tempAiMsgId || m.content));
    } finally {
      clearTimeout(timeoutId);
      setIsStreaming(false);
    }
  };

  const fetchPrompts = useCallback(async () => {
    try {
      setError(null);
      const res = await api.get('/ai/copilot/prompts');
      setPrompts(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to fetch prompts'));
    }
  }, []);

  const value = {
    conversations, activeConversation, messages, isStreaming,
    prompts, workflows, loading, error,
    fetchConversations, loadConversation, sendMessage, fetchPrompts
  };

  return <AICopilotContext.Provider value={value}>{children}</AICopilotContext.Provider>;
};
