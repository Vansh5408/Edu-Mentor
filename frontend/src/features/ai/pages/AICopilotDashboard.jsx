import React, { useState, useEffect, useRef } from 'react';
import { useAICopilot } from '../../../context/AICopilotContext';
import { useAuth } from '../../../contexts/AuthContext';

const AICopilotDashboard = () => {
    const { messages, sendMessage, isStreaming, fetchConversations, activeConversation } = useAICopilot();
    const { user } = useAuth();
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetchConversations();
    }, [fetchConversations]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim() || isStreaming) return;
        sendMessage(input);
        setInput('');
    };

    return (
        <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b p-4 flex justify-between items-center shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                        <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-transparent bg-clip-text mr-2">
                            EduMentor AI Copilot
                        </span>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full uppercase tracking-wider">{user?.role} Mode</span>
                    </h1>
                    <p className="text-sm text-gray-500">{activeConversation?.title || 'Start a new conversation'}</p>
                </div>
            </div>

            {}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                        <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        <p className="text-xl">How can I assist you today?</p>
                        <div className="mt-8 flex gap-4">
                            <button onClick={() => setInput('Summarize my recent activity')} className="px-4 py-2 bg-white border rounded-full text-sm hover:shadow">Summarize my activity</button>
                            <button onClick={() => setInput('What should I focus on next?')} className="px-4 py-2 bg-white border rounded-full text-sm hover:shadow">What should I focus on?</button>
                        </div>
                    </div>
                ) : (
                    messages.map((msg, idx) => (
                        <div key={msg._id || idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-3xl rounded-2xl p-4 ${
                                msg.role === 'user' 
                                ? 'bg-blue-600 text-white rounded-br-sm' 
                                : 'bg-white border text-gray-800 rounded-bl-sm shadow-sm'
                            }`}>
                                <div className="whitespace-pre-wrap">{msg.content}</div>
                                {msg.role === 'assistant' && msg.content === '' && isStreaming && (
                                    <div className="flex space-x-1 mt-2">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>

            {}
            <div className="p-4 bg-white border-t">
                <form onSubmit={handleSend} className="max-w-4xl mx-auto relative">
                    <input 
                        type="text" 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={`Ask AI Copilot (${user?.role} Context)...`}
                        className="w-full pl-6 pr-16 py-4 bg-gray-50 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
                        disabled={isStreaming}
                    />
                    <button 
                        type="submit" 
                        disabled={!input.trim() || isStreaming}
                        className="absolute right-2 top-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AICopilotDashboard;
