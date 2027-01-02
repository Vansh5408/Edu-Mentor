import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from "../../services/apiClient";
import { ShieldCheck, Download, Star, ExternalLink } from 'lucide-react';

const IntegrationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [plugin, setPlugin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [installError, setInstallError] = useState('');
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchPlugin = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await api.get('/integrations/marketplace');
        const list = Array.isArray(response?.data?.data) ? response.data.data : [];
        const matched = list.find((item) => String(item?._id ?? item?.id) === String(id));
        if (!active) return;
        if (!matched) {
          setPlugin(null);
          setError('Integration not found in the marketplace.');
        } else {
          setPlugin(matched);
        }
      } catch (err) {
        if (!active) return;
        setPlugin(null);
        setError(err?.response?.data?.message || err?.message || 'Failed to load integration details.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchPlugin();
    return () => { active = false; };
  }, [id]);

  const handleInstall = async () => {
    const pluginId = plugin?._id || plugin?.id;
    if (!pluginId) {
      setInstallError('Invalid integration identifier.');
      return;
    }
    setInstalling(true);
    setInstallError('');
    try {
      const res = await api.post('/integrations/install', { pluginId });
      if (res?.data?.success !== false) {
        navigate('/admin/settings/integrations');
      } else {
        setInstallError(res?.data?.message || 'Failed to install integration.');
      }
    } catch (err) {
      setInstallError(err?.response?.data?.message || err?.message || 'Failed to install integration.');
    } finally {
      setInstalling(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 flex justify-center items-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !plugin) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-red-200 dark:border-red-900 p-8 text-center">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Integration Unavailable</h1>
          <p className="text-sm text-red-600 dark:text-red-400 mb-6">{error || 'Plugin not found.'}</p>
          <Link to="/admin/settings/integrations" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const pluginName = plugin.name || 'Unnamed Integration';
  const developerName = plugin.developer?.name || 'Unknown Developer';
  const developerWebsite = plugin.developer?.website;
  const categories = Array.isArray(plugin.categories) ? plugin.categories : [];
  const requestedPermissions = Array.isArray(plugin.requestedPermissions) ? plugin.requestedPermissions : [];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {installError && (
          <div className="mx-8 mt-6 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {installError}
          </div>
        )}
        <div className="p-8 flex flex-col md:flex-row items-start md:items-center justify-between border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg flex items-center justify-center text-white text-3xl font-bold">
              {pluginName.charAt(0)}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{pluginName}</h1>
              <p className="text-gray-500 mt-1 flex items-center space-x-2">
                <span>By {developerName}</span>
                {developerName === 'EduMentor Official' && (
                  <ShieldCheck className="w-4 h-4 text-green-500" />
                )}
              </p>
              <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                {plugin.rating != null && (
                  <span className="flex items-center"><Star className="w-4 h-4 text-yellow-400 mr-1 fill-current" /> {plugin.rating}</span>
                )}
                {plugin.version && <span>Version {plugin.version}</span>}
              </div>
            </div>
          </div>
          <button
            onClick={handleInstall}
            disabled={installing}
            className="mt-6 md:mt-0 flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-md disabled:opacity-70"
          >
            <Download className="w-5 h-5" />
            <span>{installing ? 'Installing...' : 'Install Integration'}</span>
          </button>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="md:col-span-2 space-y-8">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Overview</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {plugin.description || 'No description provided.'}
              </p>
            </section>
          </div>
          
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-700/50 p-6 rounded-xl">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Information</h3>
              <ul className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
                <li>
                  <span className="block text-gray-500 mb-1">Developer</span>
                  {developerWebsite ? (
                    <a href={developerWebsite} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center">
                      {developerName} <ExternalLink className="w-3 h-3 ml-1" />
                    </a>
                  ) : (
                    <span>{developerName}</span>
                  )}
                </li>
                <li>
                  <span className="block text-gray-500 mb-1">Categories</span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {categories.length > 0 ? categories.map((c) => (
                      <span key={c} className="bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded text-xs">{c}</span>
                    )) : <span className="text-gray-400">Uncategorized</span>}
                  </div>
                </li>
                <li>
                  <span className="block text-gray-500 mb-1">Required Permissions</span>
                  {requestedPermissions.length > 0 ? (
                    <ul className="list-disc list-inside mt-1 space-y-1">
                      {requestedPermissions.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-gray-400">None specified</span>
                  )}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationDetails;
