import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from "../../services/apiClient";
import { ShieldCheck, Download, Star, ExternalLink } from 'lucide-react';

const IntegrationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [plugin, setPlugin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    
    
    setPlugin({
      _id: id,
      name: 'Zoom Meetings',
      description: 'Automatically schedule and join Zoom meetings directly from EduMentor courses.',
      developer: { name: 'EduMentor Official', website: 'https://edumentor.com' },
      categories: ['Communication'],
      version: '1.2.0',
      requestedPermissions: ['read:courses', 'write:calendar']
    });
    setLoading(false);
  }, [id]);

  const handleInstall = async () => {
    setInstalling(true);
    try {
      await api.post('/api/v1/integrations/install', { pluginId: plugin._id });
      
      navigate('/admin/settings/integrations');
    } catch (error) {
      console.error('Failed to install integration', error);
      
    } finally {
      setInstalling(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!plugin) return <div>Plugin not found</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {}
        <div className="p-8 flex flex-col md:flex-row items-start md:items-center justify-between border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg flex items-center justify-center text-white text-3xl font-bold">
              {plugin.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{plugin.name}</h1>
              <p className="text-gray-500 mt-1 flex items-center space-x-2">
                <span>By {plugin.developer.name}</span>
                {plugin.developer.name === 'EduMentor Official' && (
                  <ShieldCheck className="w-4 h-4 text-green-500" />
                )}
              </p>
              <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                <span className="flex items-center"><Star className="w-4 h-4 text-yellow-400 mr-1 fill-current" /> 4.8 (120 reviews)</span>
                <span>Version {plugin.version}</span>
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

        {}
        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="md:col-span-2 space-y-8">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Overview</h2>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {plugin.description}
              </p>
            </section>
          </div>
          
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-700/50 p-6 rounded-xl">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Information</h3>
              <ul className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
                <li>
                  <span className="block text-gray-500 mb-1">Developer</span>
                  <a href={plugin.developer.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center">
                    {plugin.developer.name} <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                </li>
                <li>
                  <span className="block text-gray-500 mb-1">Categories</span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {plugin.categories.map(c => (
                      <span key={c} className="bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded text-xs">{c}</span>
                    ))}
                  </div>
                </li>
                <li>
                  <span className="block text-gray-500 mb-1">Required Permissions</span>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    {plugin.requestedPermissions.map(p => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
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
