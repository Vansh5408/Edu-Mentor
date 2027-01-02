import React, { useEffect, useState } from 'react';
import { useIntegration } from '../../../context/IntegrationContext';

const WebhookManager = () => {
    const { webhooks, fetchWebhooks, createWebhook, loading, error } = useIntegration();
    const [isCreating, setIsCreating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [actionError, setActionError] = useState('');
    const [newHook, setNewHook] = useState({ name: '', targetUrl: '', event: 'user.created' });

    const safeWebhooks = Array.isArray(webhooks) ? webhooks : [];

    useEffect(() => {
        fetchWebhooks();
    }, [fetchWebhooks]);

    const handleCreate = async (e) => {
        e.preventDefault();
        setActionError('');
        setSaving(true);
        try {
            await createWebhook({ ...newHook, events: [newHook.event] });
            setIsCreating(false);
            setNewHook({ name: '', targetUrl: '', event: 'user.created' });
        } catch (err) {
            setActionError(err?.response?.data?.message || err?.message || 'Failed to create webhook.');
        } finally {
            setSaving(false);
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

            {(actionError || error) && (
                <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                    {actionError || error}
                </div>
            )}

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
                        <button type="submit" disabled={saving} className="px-4 py-2 bg-indigo-600 text-white rounded font-bold disabled:opacity-60">
                            {saving ? 'Saving...' : 'Save Webhook'}
                        </button>
                    </form>
                </div>
            )}

            <div className="space-y-4">
                {safeWebhooks.length === 0 ? (
                    <div className="bg-white p-6 rounded-lg shadow text-center text-gray-500">No webhooks configured yet.</div>
                ) : (
                    safeWebhooks.map((hook, idx) => {
                        const events = Array.isArray(hook.events) ? hook.events : [];
                        return (
                            <div key={hook._id || idx} className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-lg">{hook.name}</h3>
                                    <p className="text-sm text-gray-500 font-mono">{hook.targetUrl}</p>
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {events.map(ev => (
                                            <span key={ev} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{ev}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400 mb-2">
                                        Secret: <span className="font-mono text-gray-800 bg-gray-100 px-1">{hook.secret ? '••••••••' : '—'}</span>
                                    </p>
                                    <span className={`px-2 py-1 text-xs rounded-full ${hook.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {hook.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default WebhookManager;
