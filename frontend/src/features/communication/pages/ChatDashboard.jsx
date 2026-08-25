import React, { useEffect, useState } from 'react';
import { useCommunication } from '../../../context/CommunicationContext';

const ChatDashboard = () => {
    const { conversations, activeConversation, messages, fetchConversations, loadConversation, sendMessage, loading } = useCommunication();
    const [newMessage, setNewMessage] = useState('');

    useEffect(() => {
        fetchConversations();
    }, [fetchConversations]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;
        try {
            await sendMessage(newMessage);
            setNewMessage('');
        } catch(err) {
            console.error(err);
        }
    };

    if (loading && conversations.length === 0) return <div className="p-6">Loading Messages...</div>;

    return (
        <div className="flex h-[calc(100vh-64px)] bg-gray-50 border-t border-gray-200">
            {/* Sidebar: Conversation List */}
            <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-800">Messages</h2>
                    <button className="text-blue-600 hover:bg-blue-50 p-2 rounded-full">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {conversations.map(convo => (
                        <div 
                            key={convo._id} 
                            onClick={() => loadConversation(convo._id)}
                            className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition flex items-center ${activeConversation?._id === convo._id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''}`}
                        >
                            <div className="w-12 h-12 bg-gray-300 rounded-full flex-shrink-0 mr-4"></div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-gray-900 truncate">
                                    {convo.title || convo.participants.map(p => p.firstName).join(', ')}
                                </h3>
                                <p className="text-sm text-gray-500 truncate">
                                    {convo.type === 'Group' ? 'Group Chat' : 'Direct Message'}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {}
            <div className="flex-1 flex flex-col bg-gray-50 relative">
                {activeConversation ? (
                    <>
                        <div className="h-16 bg-white border-b border-gray-200 px-6 flex items-center shadow-sm z-10">
                            <h2 className="text-lg font-bold text-gray-800">
                                {activeConversation.title || 'Conversation'}
                            </h2>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 flex flex-col-reverse">
                            {messages.map(msg => (
                                <div key={msg._id} className={`flex ${msg.senderId?._id === 'currentUserId_placeholder' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-md px-4 py-3 rounded-2xl shadow-sm ${msg.senderId?._id === 'currentUserId_placeholder' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'}`}>
                                        <p>{msg.content}</p>
                                        <span className={`text-[10px] mt-1 block ${msg.senderId?._id === 'currentUserId_placeholder' ? 'text-blue-200' : 'text-gray-400'}`}>
                                            {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-4 bg-white border-t border-gray-200">
                            <form onSubmit={handleSend} className="flex space-x-2">
                                <input 
                                    type="text" 
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type a message..." 
                                    className="flex-1 border border-gray-300 rounded-full px-6 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <button type="submit" className="bg-blue-600 text-white rounded-full p-3 w-12 h-12 flex items-center justify-center hover:bg-blue-700 transition">
                                    <svg className="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
                        <svg className="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                        <p className="text-xl">Select a conversation to start messaging</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatDashboard;
