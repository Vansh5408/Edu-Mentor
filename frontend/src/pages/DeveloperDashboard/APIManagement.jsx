import React, { useState } from 'react';
import { Key, Copy, Check, Plus, Trash2, ShieldAlert } from 'lucide-react';
import api from "../../services/apiClient";

const AVAILABLE_SCOPES = [
  { id: 'read:courses', label: 'Read Courses' },
  { id: 'read:analytics', label: 'Read Analytics' },
  { id: 'read:users', label: 'Read Users' },
  { id: 'write:courses', label: 'Write Courses' },
];

const APIManagement = () => {
  const [keys, setKeys] = useState([]);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [selectedScopes, setSelectedScopes] = useState(['read:courses']);
  const [generatedKey, setGeneratedKey] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  const toggleScope = (scopeId) => {
    setSelectedScopes((prev) =>
      prev.includes(scopeId) ? prev.filter((s) => s !== scopeId) : [...prev, scopeId]
    );
  };

  const handleGenerateKey = async (e) => {
    e.preventDefault();
    if (!newKeyName.trim() || selectedScopes.length === 0) {
      setError('Please enter a key name and select at least one scope.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const response = await api.post('/developer/api-keys', {
        name: newKeyName.trim(),
        scopes: selectedScopes,
      });
      setGeneratedKey(response?.data?.secretKey || response?.data?.data?.rawKey || null);
      setCopied(false);
      setCopyError('');
      if (response?.data?.data) {
        setKeys((prev) => [...prev, response.data.data]);
      }
      setNewKeyName('');
      setSelectedScopes(['read:courses']);
      setShowNewKeyModal(false);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to generate API key.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyKey = async () => {
    if (!generatedKey) return;
    setCopyError('');
    try {
      await navigator.clipboard.writeText(generatedKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      setCopyError('Could not copy automatically. Please select and copy the key manually.');
    }
  };

  const formatDate = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Key className="w-8 h-8 mr-3 text-blue-600" />
            API Keys
          </h1>
          <p className="text-gray-500 mt-2">Manage access tokens for programmatic API access.</p>
        </div>
        <button 
          onClick={() => { setError(''); setShowNewKeyModal(true); }}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-md"
        >
          <Plus className="w-5 h-5" />
          <span>Generate New Key</span>
        </button>
      </div>

      {error && !showNewKeyModal && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {generatedKey && (
        <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 p-6 rounded-2xl">
          <div className="flex items-start space-x-4">
            <ShieldAlert className="w-6 h-6 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-yellow-800 dark:text-yellow-500">Save your API key!</h3>
              <p className="text-yellow-700 dark:text-yellow-400 mt-1 mb-4">
                This is the only time you will see this key. If you lose it, you will need to generate a new one.
              </p>
              <div className="flex items-center bg-white dark:bg-gray-800 border border-yellow-300 dark:border-yellow-600 rounded-xl overflow-hidden shadow-sm">
                <code className="px-4 py-3 text-gray-900 dark:text-white flex-1 font-mono text-sm overflow-x-auto select-all">
                  {generatedKey}
                </code>
                <button 
                  type="button"
                  onClick={handleCopyKey}
                  className="bg-gray-100 dark:bg-gray-700 p-3 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors border-l border-yellow-300 dark:border-yellow-600 flex items-center gap-1.5 text-sm text-gray-700 dark:text-gray-200"
                  title="Copy to clipboard"
                >
                  {copied ? <Check className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5" />}
                  {copied && <span>Copied</span>}
                </button>
              </div>
              {copyError && <p className="text-xs text-red-700 mt-2">{copyError}</p>}
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button 
              type="button"
              onClick={() => { setGeneratedKey(null); setCopied(false); setCopyError(''); }}
              className="text-yellow-800 dark:text-yellow-500 font-medium hover:underline"
            >
              I have saved it securely
            </button>
          </div>
        </div>
      )}

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 px-4 py-3 rounded-xl text-sm">
        Only keys created during this session are listed below. Retrieving previously created keys is not yet exposed by the API.
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 text-sm uppercase tracking-wider">
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium">Prefix</th>
              <th className="px-6 py-4 font-medium">Scopes</th>
              <th className="px-6 py-4 font-medium">Created</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {keys.map((key, idx) => (
              <tr key={key._id || idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors">
                <td className="px-6 py-4 text-gray-900 dark:text-white font-medium">{key.name}</td>
                <td className="px-6 py-4 font-mono text-sm text-gray-500">{key.prefix ? `${key.prefix}***` : '—'}</td>
                <td className="px-6 py-4 text-xs text-gray-600 dark:text-gray-300">
                  {Array.isArray(key.scopes) && key.scopes.length > 0 ? key.scopes.join(', ') : '—'}
                </td>
                <td className="px-6 py-4 text-gray-500">{formatDate(key.createdAt)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                    key.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {key.status || 'Active'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    type="button"
                    disabled
                    title="API key revocation is not yet available"
                    className="text-gray-300 p-2 rounded-lg cursor-not-allowed"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {keys.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            No API keys generated in this session. Generate one to get started.
          </div>
        )}
      </div>

      {showNewKeyModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Generate API Key</h2>
            <form onSubmit={handleGenerateKey}>
              <div className="mb-5">
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">Key Name</label>
                <input 
                  type="text" 
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="e.g., Zapier Integration"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all dark:text-white"
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">Scopes</label>
                <div className="space-y-2">
                  {AVAILABLE_SCOPES.map((scope) => (
                    <label key={scope.id} className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedScopes.includes(scope.id)}
                        onChange={() => toggleScope(scope.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span>{scope.label} <span className="text-xs text-gray-400 font-mono">({scope.id})</span></span>
                    </label>
                  ))}
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => { setShowNewKeyModal(false); setError(''); }}
                  className="px-5 py-2.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submitting || selectedScopes.length === 0}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Generating...' : 'Generate Key'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default APIManagement;
