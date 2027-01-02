import React, { useEffect, useState } from 'react';
import { getRecommendedDiscovery } from '../../services/Search/searchService';
import SearchResultCard from '../../components/Search/SearchResultCard';
import { FiCompass, FiLoader } from 'react-icons/fi';

const RecommendedDiscovery = () => {
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchRecommended = async () => {
      try {
        setError(null);
        const res = await getRecommendedDiscovery();
        if (!active) return;
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setRecommended(list);
      } catch (err) {
        if (!active) return;
        console.error("Error fetching recommended:", err);
        setError(err?.response?.data?.message || err?.message || 'Failed to load recommendations.');
        setRecommended([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchRecommended();
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8 border-b border-gray-200 dark:border-gray-800 pb-4">
          <FiCompass className="text-3xl text-blue-500" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Discovery</h1>
            <p className="text-gray-500">Personalized recommendations just for you</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
             <FiLoader className="text-4xl text-blue-500 animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-6 text-center">
            {error}
          </div>
        ) : recommended.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            No recommendations available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {recommended.map((item, i) => (
              <SearchResultCard key={item._id || i} result={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendedDiscovery;
