import React, { useState, useEffect } from 'react';
import api from "../../services/apiClient";
import MarketplaceCard from '../../components/integrations/MarketplaceCard';

const IntegrationMarketplace = () => {
  const [plugins, setPlugins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    let active = true;
    const fetchPlugins = async () => {
      setError('');
      try {
        const response = await api.get('/integrations/marketplace');
        if (!active) return;
        setPlugins(Array.isArray(response?.data?.data) ? response.data.data : []);
      } catch (err) {
        if (!active) return;
        setPlugins([]);
        setError(err?.response?.data?.message || err?.message || 'Failed to load marketplace integrations.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchPlugins();
    return () => { active = false; };
  }, []);

  const categories = ['All', 'Learning Tools', 'Payment Services', 'Communication', 'Analytics', 'Productivity'];

  const safePlugins = Array.isArray(plugins) ? plugins : [];
  const filteredPlugins = categoryFilter === 'All' 
    ? safePlugins 
    : safePlugins.filter((p) => Array.isArray(p?.categories) && p.categories.includes(categoryFilter));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Integration Marketplace</h1>
          <p className="text-gray-500 mt-2">Connect EduMentor with your favorite tools</p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="flex space-x-4 overflow-x-auto pb-4">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
              categoryFilter === cat 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredPlugins.map(plugin => (
            <MarketplaceCard key={plugin._id} plugin={plugin} />
          ))}
          {!error && filteredPlugins.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
              No integrations found in this category.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default IntegrationMarketplace;
