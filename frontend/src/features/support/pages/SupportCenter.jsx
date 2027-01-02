import React, { useEffect, useState } from 'react';
import { useSupport } from '../../../context/SupportContext';

const formatDate = (value) => {
    if (!value) return '—';
    const dt = new Date(value);
    return Number.isNaN(dt.getTime()) ? '—' : dt.toLocaleDateString();
};

const SupportCenter = () => {
    const { tickets, fetchTickets, createTicket } = useSupport();
    const [isCreating, setIsCreating] = useState(false);
    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', text: '' });

    const safeTickets = Array.isArray(tickets) ? tickets : [];

    useEffect(() => {
        fetchTickets();
    }, [fetchTickets]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setFeedback({ type: '', text: '' });
        try {
            await createTicket({ subject, description });
            setIsCreating(false);
            setSubject('');
            setDescription('');
            setFeedback({ type: 'success', text: 'Ticket submitted successfully. The AI Support Assistant is reviewing it.' });
        } catch (err) {
            setFeedback({
                type: 'error',
                text: err?.response?.data?.message || err?.message || 'Failed to submit support ticket.',
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Support Center</h1>
                    <p className="text-gray-500 mt-1">How can we help you today?</p>
                </div>
                <button 
                    onClick={() => setIsCreating(!isCreating)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold shadow-md transition"
                >
                    {isCreating ? 'Cancel' : '+ Create Ticket'}
                </button>
            </div>

            {feedback.text && (
                <div className={`px-4 py-3 rounded-xl text-sm font-medium border ${
                    feedback.type === 'success'
                        ? 'bg-green-50 border-green-200 text-green-700'
                        : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                    {feedback.text}
                </div>
            )}

            {isCreating && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 animate-fade-in">
                    <h2 className="font-bold text-gray-800 mb-4">New Support Request</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Subject</label>
                            <input 
                                type="text" 
                                required
                                value={subject}
                                onChange={e => setSubject(e.target.value)}
                                placeholder="E.g., Cannot access course video"
                                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                            <textarea 
                                required
                                rows="4"
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                placeholder="Please provide as much detail as possible..."
                                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            ></textarea>
                            <p className="text-xs text-gray-500 mt-2">
                                <strong>Note:</strong> Our AI Assistant will analyze your request and may provide an instant solution!
                            </p>
                        </div>
                        <button type="submit" disabled={submitting} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold disabled:opacity-50">
                            {submitting ? 'Submitting...' : 'Submit Ticket'}
                        </button>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <h2 className="font-bold text-gray-800">Your Tickets</h2>
                </div>
                
                {safeTickets.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">
                        You don't have any open tickets.
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {safeTickets.map(ticket => (
                            <div key={ticket._id} className="p-6 hover:bg-gray-50 transition">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex space-x-3 items-center">
                                        <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                                            ticket.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                                            ticket.status === 'Waiting For User' ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>
                                            {ticket.status}
                                        </span>
                                        <span className="text-xs text-gray-500 font-semibold">{ticket.category}</span>
                                    </div>
                                    <span className="text-xs text-gray-400">{formatDate(ticket.createdAt)}</span>
                                </div>
                                <h3 className="font-bold text-gray-900">{ticket.subject}</h3>
                                <p className="text-sm text-gray-500 mt-1 truncate">{ticket.description}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SupportCenter;
