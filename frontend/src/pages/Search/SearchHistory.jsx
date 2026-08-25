import React, { useEffect, useState } from 'react';
import { useSearch } from '../../context/SearchContext';
import { FiClock, FiTrash2, FiSearch } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const SearchHistory = () => {
  const { searchHistory, clearHistory, performSearch, setQuery } = useSearch();
  const navigate = useNavigate();

  const handleHistoryClick = (query) => {
    setQuery(query);
    performSearch(query);
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <FiClock className="text-3xl text-blue-500" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Search History</h1>
              <p className="text-gray-500 text-sm">Review and manage your past searches</p>
            </div>
          </div>
          
          {searchHistory.length > 0 && (
            <button 
              onClick={() => clearHistory()}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
            >
              <FiTrash2 />
              Clear History
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {searchHistory.length > 0 ? (
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {searchHistory.map((item) => (
                <li key={item._id} className="group hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div className="flex items-center justify-between p-4 sm:p-6">
                    <button 
                      onClick={() => handleHistoryClick(item.query)}
                      className="flex-1 flex items-center gap-4 text-left"
                    >
                      <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-gray-700 flex items-center justify-center text-blue-500">
                        <FiSearch />
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">
                          {item.query}
                        </h4>
                        <span className="text-xs text-gray-500">
                          {new Date(item.createdAt).toLocaleDateString()} at {new Date(item.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </button>
                    
                    <button 
                      onClick={() => clearHistory(item._id)}
                      className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-gray-600 rounded-lg transition-all"
                      title="Delete this record"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-12 text-center">
              <FiClock className="text-5xl text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No search history</h3>
              <p className="text-gray-500">Your recent searches will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchHistory;
