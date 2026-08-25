import React, { useEffect, useState } from 'react';
import { useSupport } from '../../../context/SupportContext';

const AgentDashboard = () => {
    const { tickets, fetchTickets, activeTicketData, getTicketDetails, replyTicket, updateStatus } = useSupport();
    const [replyText, setReplyText] = useState('');

    useEffect(() => {
        fetchTickets();
    }, [fetchTickets]);

    useEffect(() => {
        if (tickets.length > 0 && !activeTicketData) {
            getTicketDetails(tickets[0]._id);
        }
    }, [tickets, activeTicketData, getTicketDetails]);

    const handleReply = async (isInternal = false) => {
        if (!replyText.trim() || !activeTicketData) return;
        await replyTicket(activeTicketData.ticket._id, replyText, isInternal);
        setReplyText('');
    };

    const handleResolve = async () => {
        if (!activeTicketData) return;
        await updateStatus(activeTicketData.ticket._id, 'Resolved');
        alert('Ticket marked as Resolved!');
    };

    return (
        <div className="flex h-[calc(100vh-64px)] bg-gray-50">
            {}
            <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto flex flex-col">
                <div className="p-4 border-b border-gray-100 bg-gray-900 text-white sticky top-0">
                    <h2 className="font-bold">Agent Workspace</h2>
                    <p className="text-xs text-gray-400 mt-1">{tickets.length} tickets in queue</p>
                </div>
                <div className="divide-y divide-gray-100 flex-1">
                    {tickets.map(ticket => (
                        <div 
                            key={ticket._id} 
                            onClick={() => getTicketDetails(ticket._id)}
                            className={`p-4 cursor-pointer transition ${activeTicketData?.ticket?._id === ticket._id ? 'bg-indigo-50 border-l-4 border-indigo-600' : 'hover:bg-gray-50 border-l-4 border-transparent'}`}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className={`text-xs font-bold ${ticket.priority === 'Critical' ? 'text-red-600' : 'text-gray-500'}`}>
                                    {ticket.priority} Priority
                                </span>
                                <span className="text-xs text-gray-400">{new Date(ticket.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <h4 className="font-bold text-gray-800 text-sm truncate">{ticket.subject}</h4>
                            <div className="flex items-center mt-2 space-x-2">
                                <span className="text-[10px] font-bold bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded">{ticket.status}</span>
                                {ticket.aiSuggestedCategory && (
                                    <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded flex items-center">
                                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                        AI: {ticket.aiSuggestedCategory}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {}
            {activeTicketData ? (
                <div className="flex-1 flex flex-col h-full relative">
                    {}
                    <div className="bg-white p-6 border-b border-gray-200 flex justify-between items-center shadow-sm z-10">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">{activeTicketData.ticket.subject}</h2>
                            <p className="text-sm text-gray-500 mt-1 flex items-center">
                                Requester ID: {activeTicketData.ticket.requesterId?._id || 'Unknown'} 
                                <span className="mx-2">•</span> 
                                Status: <strong className="ml-1 text-gray-800">{activeTicketData.ticket.status}</strong>
                            </p>
                        </div>
                        <div className="flex space-x-3">
                            <button onClick={handleResolve} className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-green-700 shadow">Mark Resolved</button>
                        </div>
                    </div>

                    {}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50">
                        {}
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 max-w-3xl">
                            <div className="flex justify-between mb-2">
                                <span className="font-bold text-gray-800 text-sm">User</span>
                                <span className="text-xs text-gray-400">{new Date(activeTicketData.ticket.createdAt).toLocaleString()}</span>
                            </div>
                            <p className="text-gray-700 whitespace-pre-wrap">{activeTicketData.ticket.description}</p>
                        </div>

                        {}
                        {activeTicketData.messages.map(msg => (
                            <div key={msg._id} className={`p-4 rounded-lg shadow-sm max-w-3xl ${msg.isInternalNote ? 'bg-yellow-50 border border-yellow-200' : 'bg-white border border-gray-100'} ${msg.aiDrafted ? 'border-l-4 border-l-blue-500' : ''}`}>
                                <div className="flex justify-between mb-2">
                                    <span className="font-bold text-sm flex items-center">
                                        {msg.isInternalNote ? <span className="text-yellow-700 mr-2">Internal Note (Agent Only)</span> : <span className="text-gray-800">Agent</span>}
                                        {msg.aiDrafted && <span className="ml-2 text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-bold uppercase">AI Drafted</span>}
                                    </span>
                                    <span className="text-xs text-gray-400">{new Date(msg.createdAt).toLocaleString()}</span>
                                </div>
                                <p className={`whitespace-pre-wrap ${msg.isInternalNote ? 'text-yellow-900' : 'text-gray-700'}`}>{msg.message}</p>
                                
                                {msg.aiDrafted && (
                                    <div className="mt-3 pt-3 border-t border-blue-100 flex space-x-2">
                                        <button onClick={() => setReplyText(msg.message.replace('[AI DRAFT RESPONSE] \n\n', ''))} className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">Use this Draft</button>
                                        <button className="text-xs text-gray-500 hover:text-gray-700 px-2">Dismiss</button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {}
                    <div className="bg-white p-4 border-t border-gray-200">
                        <textarea 
                            rows="3"
                            value={replyText}
                            onChange={e => setReplyText(e.target.value)}
                            placeholder="Type your reply here..."
                            className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        ></textarea>
                        <div className="flex justify-between items-center mt-3">
                            <span className="text-xs text-gray-500 flex items-center">
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path></svg>
                                Attach Files
                            </span>
                            <div className="space-x-3">
                                <button onClick={() => handleReply(true)} className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded font-bold text-sm hover:bg-yellow-200">Add Internal Note</button>
                                <button onClick={() => handleReply(false)} className="px-6 py-2 bg-indigo-600 text-white rounded font-bold text-sm shadow hover:bg-indigo-700">Send Reply</button>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex items-center justify-center bg-gray-50">
                    <div className="text-center text-gray-400">
                        <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                        <p>Select a ticket from the queue to view details</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AgentDashboard;
