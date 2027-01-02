import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from "../../services/apiClient";
import DeveloperAppCard from '../../components/integrations/DeveloperAppCard';
import { Plus, Terminal, Key, Webhook } from 'lucide-react';

const DeveloperPortal = () => {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchApps = async () => {
      setError('');
      try {
        const response = await api.get('/developer/apps');
        if (!active) return;
        setApps(Array.isArray(response?.data?.data) ? response.data.data : []);
      } catch (err) {
        if (!active) return;
        setApps([]);
        setError(err?.response?.data?.message || err?.message || 'Failed to load developer applications.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchApps();
    return () => { active = false; };
  }, []);

  const safeApps = Array.isArray(apps) ? apps : [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center bg-gradient-to-r from-gray-900 to-indigo-900 rounded-3xl p-10 text-white shadow-xl">
        <div>
          <h1 className="text-4xl font-bold mb-4">Developer Portal</h1>
          <p className="text-indigo-200 text-lg max-w-2xl">
            Build and manage applications, generate API keys, and configure webhooks to extend the EduMentor platform.
          </p>
        </div>
        <div className="hidden md:block">
          <Terminal className="w-32 h-32 text-indigo-400/50" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/developer/apps" className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow group">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Terminal className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">OAuth Applications</h3>
          <p className="text-gray-500">Manage OAuth clients for building integrations that access user data securely.</p>
        </Link>

        <Link to="/developer/api-keys" className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow group">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Key className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">API Keys</h3>
          <p className="text-gray-500">Generate personal access tokens to interact with the EduMentor API programmatically.</p>
        </Link>

        <Link to="/developer/webhooks" className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow group">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Webhook className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Webhooks</h3>
          <p className="text-gray-500">Subscribe to platform events and receive real-time HTTP payloads when things happen.</p>
        </Link>
      </div>

      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Your Applications</h2>
          <button
            type="button"
            disabled
            title="OAuth app creation form is not yet available"
            className="flex items-center space-x-2 bg-blue-600/50 text-white px-4 py-2 rounded-xl cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
            <span>Create App</span>
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div>Loading apps...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {safeApps.length === 0 ? (
              <div className="col-span-full bg-gray-50 dark:bg-gray-800/50 p-12 text-center rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                <Terminal className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No applications yet</h3>
                <p className="text-gray-500 mt-2">Create your first OAuth application to get started building integrations.</p>
              </div>
            ) : (
              safeApps.map((app, i) => (
                <DeveloperAppCard key={app._id || i} app={app} />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeveloperPortal;
