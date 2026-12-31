import React, { useEffect, useState } from 'react';
import { getRecommendedDiscovery } from '../../services/Search/searchService';
import SearchResultCard from '../../components/Search/SearchResultCard';
import { FiCompass, FiLoader } from 'react-icons/fi';

const RecommendedDiscovery = () => {
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommended = async () => {
      try {
        const res = await getRecommendedDiscovery();
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        setRecommended(list);
      } catch (error) {
        console.error("Error fetching recommended:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecommended();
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
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {recommended.map(item => (
              <SearchResultCard key={item._id} result={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendedDiscovery;
