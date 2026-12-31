import React, { useEffect, useRef, useState } from 'react';
import { useSearchContext } from '../../context/SearchContext';

const DiscoveryDashboard = () => {
  const { recommendations, fetchRecommendations, loading } = useSearchContext();
  const [currentNodeId, setCurrentNodeId] = useState('65f1234a56c7d8e9f0123456');
  const lastFetchedRef = useRef(null);

  useEffect(() => {
    if (lastFetchedRef.current !== currentNodeId) {
      lastFetchedRef.current = currentNodeId;
      fetchRecommendations(currentNodeId);
    }
  }, [currentNodeId, fetchRecommendations]);

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Smart Discovery</h1>
        <p className="text-gray-500 mt-2">Discover the next best content based on your learning journey and our Knowledge Graph.</p>
      </div>

      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg p-8 text-white">
        <h2 className="text-2xl font-bold mb-2">Continue Learning</h2>
        <p className="opacity-90 mb-6">Based on your recent activity, we recommend these connected topics.</p>
        
        {loading ? (
          <div className="animate-pulse flex space-x-4">
             <div className="bg-white/20 h-32 w-1/3 rounded-xl"></div>
             <div className="bg-white/20 h-32 w-1/3 rounded-xl"></div>
             <div className="bg-white/20 h-32 w-1/3 rounded-xl"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recommendations.length > 0 ? recommendations.map((rec, i) => (
              <div key={i} className="bg-white/10 backdrop-blur border border-white/20 p-5 rounded-xl hover:bg-white/20 transition cursor-pointer">
                <div className="text-xs font-bold uppercase tracking-wider mb-2 opacity-80">{rec.type}</div>
                <h3 className="text-lg font-bold">{rec.name}</h3>
                <div className="mt-4 flex items-center text-sm font-medium">
                  Start Topic &rarr;
                </div>
              </div>
            )) : (
              <div className="col-span-3 text-center py-8">
                 <p className="text-lg">No new recommendations right now.</p>
                 <button onClick={() => setCurrentNodeId('mock123')} className="mt-4 bg-white text-indigo-600 px-6 py-2 rounded-full font-bold shadow hover:bg-gray-100">Refresh Feed</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscoveryDashboard;
