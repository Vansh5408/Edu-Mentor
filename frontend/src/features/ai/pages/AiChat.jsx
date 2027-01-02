import React, { useState, useEffect, useRef } from 'react';
import { useAi } from '../contexts/AiContext';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { FiSend, FiPlus, FiMessageSquare } from 'react-icons/fi';

const AiChat = () => {
  const { conversations, messages, loading, sending, error, fetchConversations, loadConversation, sendMessage, setActiveConversation, setMessages, activeConversation } = useAi();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    const msg = input.trim();
    if (!msg || sending || loading) return;
    setInput('');
    await sendMessage(msg);
  };

  const startNew = () => {
    setActiveConversation(null);
    setMessages([]);
  };

  return (
    <div className="h-[calc(100vh-80px)] flex max-w-7xl mx-auto p-4 gap-4">
      {/* Sidebar */}
      <div className="w-80 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col hidden md:flex">
        <div className="p-4 border-b border-gray-100">
          <button onClick={startNew} className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl font-bold shadow-md hover:bg-blue-700 transition-colors">
            <FiPlus /> New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {conversations.map(c => (
            <button 
              key={c._id} 
              onClick={() => loadConversation(c._id)}
              className={`w-full text-left p-3 rounded-xl flex items-center gap-3 transition-colors mb-1 ${activeConversation === c._id ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-gray-50 text-gray-700'}`}
            >
              <FiMessageSquare className="shrink-0" />
              <span className="truncate text-sm">{c.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col relative overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 max-w-md mx-auto">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-sm">🤖</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">EduMentor AI Tutor</h2>
              <p>Ask me anything about your courses, request study plans, or ask me to explain complex topics!</p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={msg._id || idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-6 py-4 ${msg.role === 'user' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-50 border border-gray-100 text-gray-800'}`}>
                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <MarkdownRenderer content={msg.content} />
                  )}
                </div>
              </div>
            ))
          )}
          {(loading || sending) && (
            <div className="flex justify-start">
              <div className="bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          )}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {}
        <div className="p-4 bg-white border-t border-gray-100">
          <form onSubmit={handleSend} className="relative max-w-4xl mx-auto">
            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask the AI Tutor a question..."
              disabled={sending}
              className="w-full pl-6 pr-14 py-4 bg-gray-50 border border-gray-200 rounded-full outline-none focus:ring-2 focus:ring-blue-500 transition-all text-gray-800 shadow-sm disabled:opacity-60"
            />
            <button 
              type="submit"
              disabled={!input.trim() || sending || loading}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 disabled:bg-gray-300 transition-colors shadow-md"
            >
              <FiSend className="ml-1" />
            </button>
          </form>
          <p className="text-center text-xs text-gray-400 mt-3">AI responses may occasionally contain inaccuracies. Verify important information.</p>
        </div>
      </div>
    </div>
  );
};

export default AiChat;
