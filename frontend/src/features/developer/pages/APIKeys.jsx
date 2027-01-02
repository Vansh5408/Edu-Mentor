import React, { useEffect, useState } from 'react';
import { useIntegration } from '../../../context/IntegrationContext';

const formatDate = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
};

const APIKeys = () => {
    const { apiKeys, fetchApiKeys, generateApiKey, revokeApiKey, loading, error } = useIntegration();
    const [showCreate, setShowCreate] = useState(false);
    const [keyName, setKeyName] = useState('');
    const [creating, setCreating] = useState(false);
    const [generatedKey, setGeneratedKey] = useState('');
    const [copied, setCopied] = useState(false);
    const [actionError, setActionError] = useState('');

    const safeApiKeys = Array.isArray(apiKeys) ? apiKeys : [];

    useEffect(() => {
        fetchApiKeys();
    }, [fetchApiKeys]);

    const handleGenerate = async (e) => {
        e.preventDefault();
        const trimmed = keyName.trim();
        if (!trimmed) return;
        setActionError('');
        setCreating(true);
        try {
            const result = await generateApiKey({ name: trimmed });
            setGeneratedKey(result?.rawKey || '');
            setCopied(false);
            setKeyName('');
            setShowCreate(false);
            if (!result?.rawKey) {
                setActionError('API key was created, but no raw key was returned by the server.');
            }
        } catch (err) {
            setActionError(err?.response?.data?.message || err?.message || 'Failed to generate API key.');
        } finally {
            setCreating(false);
        }
    };

    const handleCopyKey = async () => {
        if (!generatedKey) return;
        try {
            await navigator.clipboard.writeText(generatedKey);
            setCopied(true);
        } catch {
            setActionError('Unable to copy key automatically. Please copy it manually.');
        }
    };

    const handleRevoke = async (id) => {
        if (!window.confirm('Are you sure you want to revoke this key?')) return;
        setActionError('');
        try {
            await revokeApiKey(id);
        } catch (err) {
            setActionError(err?.response?.data?.message || err?.message || 'Failed to revoke API key.');
        }
    };

    if (loading) return <div className="p-6">Loading API Keys...</div>;

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">API Keys</h1>
                <button onClick={() => setShowCreate(!showCreate)} className="px-4 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700">
                    {showCreate ? 'Cancel' : '+ Generate New Key'}
                </button>
            </div>

            {(actionError || error) && (
                <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                    {actionError || error}
                </div>
            )}

            {showCreate && (
                <form onSubmit={handleGenerate} className="bg-white p-5 rounded-lg shadow border border-blue-100 flex flex-wrap gap-3 items-end">
                    <div className="flex-1 min-w-[240px]">
                        <label className="block text-sm font-semibold mb-1 text-gray-700">Key Name</label>
                        <input
                            type="text"
                            required
                            value={keyName}
                            onChange={(e) => setKeyName(e.target.value)}
                            placeholder="e.g. Production App"
                            className="w-full border rounded px-3 py-2 text-sm"
                        />
                    </div>
                    <button type="submit" disabled={creating || !keyName.trim()} className="px-4 py-2 bg-blue-600 text-white rounded font-bold text-sm hover:bg-blue-700 disabled:bg-gray-300">
                        {creating ? 'Generating...' : 'Create Key'}
                    </button>
                </form>
            )}

            {generatedKey && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-5 space-y-3">
                    <div className="flex justify-between items-start gap-4">
                        <div>
                            <h2 className="font-bold text-amber-900">API Key Generated</h2>
                            <p className="text-sm text-amber-800">Copy this key now. For security, it will not be shown again.</p>
                        </div>
                        <button type="button" onClick={() => setGeneratedKey('')} className="text-xs font-semibold text-amber-900 hover:underline">
                            Dismiss
                        </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <code className="flex-1 bg-white border border-amber-200 rounded px-3 py-2 font-mono text-sm break-all text-gray-900">
                            {generatedKey}
                        </code>
                        <button type="button" onClick={handleCopyKey} className="px-4 py-2 bg-amber-600 text-white rounded font-bold text-sm hover:bg-amber-700">
                            {copied ? 'Copied' : 'Copy'}
                        </button>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="p-4 font-semibold text-sm text-gray-600">Name</th>
                            <th className="p-4 font-semibold text-sm text-gray-600">Key Prefix</th>
                            <th className="p-4 font-semibold text-sm text-gray-600">Total Requests</th>
                            <th className="p-4 font-semibold text-sm text-gray-600">Created</th>
                            <th className="p-4 font-semibold text-sm text-gray-600">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {safeApiKeys.map((key, idx) => (
                            <tr key={key._id || idx} className="border-b">
                                <td className="p-4 font-medium">{key.name}</td>
                                <td className="p-4 text-gray-500 font-mono text-sm">{key.prefix || '—'}</td>
                                <td className="p-4">{key.totalRequests ?? 0}</td>
                                <td className="p-4 text-sm text-gray-500">{formatDate(key.createdAt)}</td>
                                <td className="p-4">
                                    <button 
                                        onClick={() => handleRevoke(key._id)} 
                                        className="text-red-600 text-sm font-semibold hover:underline"
                                    >
                                        Revoke
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {safeApiKeys.length === 0 && (
                            <tr>
                                <td colSpan="5" className="p-6 text-center text-gray-500">No active API keys found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default APIKeys;
