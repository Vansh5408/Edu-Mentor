import React, { useEffect, useState } from 'react';
import { useCommunity } from '../../context/CommunityContext';
import { Link } from 'react-router-dom';
import PostCard from '../../components/Community/PostCard';
import { FiMessageSquare, FiPlus, FiLoader } from 'react-icons/fi';

const CommunityHome = () => {
  const { posts, fetchPosts, loading, error, filters, setFilters } = useCommunity();
  const safePosts = Array.isArray(posts) ? posts : [];
  const [activeTab, setActiveTab] = useState('newest');

  useEffect(() => {
    fetchPosts(filters);
  }, [filters, fetchPosts]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'popular') {
       fetchPosts({ ...filters, sortBy: 'popular' });
    } else if (tab === 'unsolved') {
       fetchPosts({ ...filters, isSolved: 'false' });
    } else {
       fetchPosts({ ...filters, sortBy: 'newest', isSolved: undefined });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-8">
        
        {}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FiMessageSquare className="text-blue-500" /> Community Discussions
            </h1>
            <Link 
              to="/student/community/ask"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors"
            >
              <FiPlus /> Ask a Question
            </Link>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden mb-6">
            <div className="flex border-b border-gray-100 dark:border-gray-700">
              {['newest', 'popular', 'unsolved'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleTabChange(tab)}
                  className={`flex-1 py-3 text-sm font-medium capitalize text-center border-b-2 transition-colors ${
                    activeTab === tab 
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-gray-700/50' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/30'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <FiLoader className="animate-spin text-4xl text-blue-500" />
            </div>
          ) : posts.length > 0 ? (
            <div className="space-y-4">
              {posts.map(post => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
              <FiMessageSquare className="text-5xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">No discussions found</h3>
              <p className="text-gray-500">Be the first to ask a question!</p>
            </div>
          )}
        </div>

        {}
        <div className="w-full md:w-64 lg:w-72 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Categories</h3>
            <ul className="space-y-2">
              {['Mathematics', 'Science', 'English', 'Computer Science', 'Exam Preparation'].map(cat => (
                <li key={cat}>
                  <button 
                    onClick={() => setFilters({ ...filters, category: cat })}
                    className={`text-sm w-full text-left px-3 py-2 rounded-lg transition-colors ${
                      filters.category === cat 
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 font-medium' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    {cat}
                  </button>
                </li>
              ))}
              <li>
                <button 
                  onClick={() => setFilters({ ...filters, category: '' })}
                  className="text-sm w-full text-left px-3 py-2 rounded-lg transition-colors text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Clear Filters
                </button>
              </li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CommunityHome;
