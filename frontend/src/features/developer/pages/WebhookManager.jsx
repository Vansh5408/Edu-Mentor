import React, { useEffect, useState } from 'react';
import { useIntegration } from '../../../context/IntegrationContext';

const WebhookManager = () => {
    const { webhooks, fetchWebhooks, createWebhook, loading } = useIntegration();
    const [isCreating, setIsCreating] = useState(false);
    const [newHook, setNewHook] = useState({ name: '', targetUrl: '', event: 'user.created' });

    useEffect(() => {
        fetchWebhooks();
    }, [fetchWebhooks]);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createWebhook({ ...newHook, events: [newHook.event] });
            setIsCreating(false);
            setNewHook({ name: '', targetUrl: '', event: 'user.created' });
        } catch(e) {
            alert('Failed to create webhook');
        }
    };

    if (loading) return <div className="p-6">Loading Webhooks...</div>;

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Webhooks</h1>
                <button onClick={() => setIsCreating(!isCreating)} className="px-4 py-2 bg-indigo-600 text-white rounded font-bold hover:bg-indigo-700">
                    {isCreating ? 'Cancel' : '+ New Webhook'}
                </button>
            </div>

            {isCreating && (
                <div className="bg-white p-6 rounded-lg shadow-sm border border-indigo-100 mb-6">
                    <h2 className="text-xl font-bold mb-4">Create Endpoint</h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold mb-1">Name</label>
                            <input required type="text" value={newHook.name} onChange={e=>setNewHook({...newHook, name: e.target.value})} className="w-full border p-2 rounded" placeholder="e.g. Sync to CRM" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-1">Target URL</label>
                            <input required type="url" value={newHook.targetUrl} onChange={e=>setNewHook({...newHook, targetUrl: e.target.value})} className="w-full border p-2 rounded" placeholder="https://api.yourdomain.com/webhook" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-1">Event Type</label>
                            <select value={newHook.event} onChange={e=>setNewHook({...newHook, event: e.target.value})} className="w-full border p-2 rounded">
                                <option value="user.created">User Created</option>
                                <option value="course.published">Course Published</option>
                                <option value="payment.completed">Payment Completed</option>
                            </select>
                        </div>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded font-bold">Save Webhook</button>
                    </form>
                </div>
            )}

            <div className="space-y-4">
                {webhooks.map(hook => (
                    <div key={hook._id} className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-lg">{hook.name}</h3>
                            <p className="text-sm text-gray-500 font-mono">{hook.targetUrl}</p>
                            <div className="mt-2 flex gap-2">
                                {hook.events.map(ev => (
                                    <span key={ev} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{ev}</span>
                                ))}
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-gray-400 mb-2">Secret: <span className="font-mono text-gray-800 bg-gray-100 px-1">{hook.secret.substring(0,8)}...</span></p>
                            <span className={`px-2 py-1 text-xs rounded-full ${hook.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {hook.isActive ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default WebhookManager;
