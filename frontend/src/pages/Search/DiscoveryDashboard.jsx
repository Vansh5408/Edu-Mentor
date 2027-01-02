import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSearch } from '../../context/SearchContext';

const DiscoveryDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialNodeId = searchParams.get('nodeId') || '';
  const { recommendations, fetchRecommendations, loading } = useSearch();
  const [nodeInput, setNodeInput] = useState(initialNodeId);
  const [activeNodeId, setActiveNodeId] = useState(initialNodeId);

  const safeRecommendations = Array.isArray(recommendations) ? recommendations : [];

  useEffect(() => {
    if (activeNodeId) {
      fetchRecommendations(activeNodeId);
    }
  }, [activeNodeId, fetchRecommendations]);

  const handleLoadRecommendations = (e) => {
    e.preventDefault();
    const trimmed = nodeInput.trim();
    if (!trimmed) return;
    setActiveNodeId(trimmed);
    setSearchParams({ nodeId: trimmed });
  };

  const handleRefresh = () => {
    if (activeNodeId) {
      fetchRecommendations(activeNodeId);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Smart Discovery</h1>
        <p className="text-gray-500 mt-2">Discover the next best content based on your learning journey and our Knowledge Graph.</p>
      </div>

      <form onSubmit={handleLoadRecommendations} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={nodeInput}
          onChange={(e) => setNodeInput(e.target.value)}
          placeholder="Enter a topic or node ID to get connected recommendations"
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
          disabled={!nodeInput.trim() || loading}
        >
          Load Recommendations
        </button>
      </form>

      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg p-8 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold mb-1">Continue Learning</h2>
            <p className="opacity-90">
              {activeNodeId
                ? `Connected topics for node ${activeNodeId}.`
                : 'Select or enter a topic node ID above to load personalized recommendations.'}
            </p>
          </div>
          {activeNodeId && (
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-full text-sm font-semibold transition disabled:opacity-50"
            >
              Refresh Feed
            </button>
          )}
        </div>
        
        {loading ? (
          <div className="animate-pulse flex space-x-4">
             <div className="bg-white/20 h-32 w-1/3 rounded-xl"></div>
             <div className="bg-white/20 h-32 w-1/3 rounded-xl"></div>
             <div className="bg-white/20 h-32 w-1/3 rounded-xl"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {safeRecommendations.length > 0 ? safeRecommendations.map((rec, i) => (
              <div key={rec._id || i} className="bg-white/10 backdrop-blur border border-white/20 p-5 rounded-xl">
                <div className="text-xs font-bold uppercase tracking-wider mb-2 opacity-80">{rec.type}</div>
                <h3 className="text-lg font-bold">{rec.name || rec.title || 'Untitled Topic'}</h3>
              </div>
            )) : (
              <div className="col-span-3 text-center py-8">
                 <p className="text-lg">
                   {activeNodeId
                     ? 'No new recommendations right now for this topic.'
                     : 'Enter a valid topic node ID above to discover connected topics.'}
                 </p>
                 {activeNodeId && (
                   <button
                     type="button"
                     onClick={handleRefresh}
                     className="mt-4 bg-white text-indigo-600 px-6 py-2 rounded-full font-bold shadow hover:bg-gray-100"
                   >
                     Refresh Feed
                   </button>
                 )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscoveryDashboard;
