import React, { useState } from 'react';
import { Key, Copy, Plus, Trash2, ShieldAlert } from 'lucide-react';
import api from "../../services/apiClient";

const APIManagement = () => {
  const [keys, setKeys] = useState([
    
    { _id: '1', name: 'Production Sync', prefix: 'edu_live_a1b2', scopes: ['read:courses', 'write:users'], createdAt: new Date().toISOString(), status: 'Active' }
  ]);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [generatedKey, setGeneratedKey] = useState(null);

  const handleGenerateKey = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/developer/api-keys', { name: newKeyName, scopes: ['*'] });
      setGeneratedKey(response?.data?.secretKey || null);
      if (response?.data?.data) {
        setKeys([...keys, { ...response.data.data, prefix: response.data.data.prefix }]);
      }
      setNewKeyName('');
    } catch (error) {
      console.error('Failed to generate key', error);
    }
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
          onClick={() => setShowNewKeyModal(true)}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-md"
        >
          <Plus className="w-5 h-5" />
          <span>Generate New Key</span>
        </button>
      </div>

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
                <code className="px-4 py-3 text-gray-900 dark:text-white flex-1 font-mono text-sm overflow-x-auto">
                  {generatedKey}
                </code>
                <button 
                  onClick={() => navigator.clipboard.writeText(generatedKey)}
                  className="bg-gray-100 dark:bg-gray-700 p-3 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors border-l border-yellow-300 dark:border-yellow-600"
                  title="Copy to clipboard"
                >
                  <Copy className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>
              </div>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button 
              onClick={() => setGeneratedKey(null)}
              className="text-yellow-800 dark:text-yellow-500 font-medium hover:underline"
            >
              I have saved it securely
            </button>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 text-sm uppercase tracking-wider">
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium">Prefix</th>
              <th className="px-6 py-4 font-medium">Created</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {keys.map((key) => (
              <tr key={key._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors">
                <td className="px-6 py-4 text-gray-900 dark:text-white font-medium">{key.name}</td>
                <td className="px-6 py-4 font-mono text-sm text-gray-500">{key.prefix}***</td>
                <td className="px-6 py-4 text-gray-500">{new Date(key.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                    key.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {key.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {keys.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            No API keys found. Generate one to get started.
          </div>
        )}
      </div>

      {showNewKeyModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Generate API Key</h2>
            <form onSubmit={handleGenerateKey}>
              <div className="mb-6">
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
              <div className="flex justify-end space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowNewKeyModal(false)}
                  className="px-5 py-2.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors shadow-md"
                >
                  Generate Key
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
