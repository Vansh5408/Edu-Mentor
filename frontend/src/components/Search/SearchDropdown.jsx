import React from 'react';
import { useSearch } from '../../context/SearchContext';
import { useNavigate } from 'react-router-dom';
import { FiClock, FiTrendingUp, FiX } from 'react-icons/fi';
import SuggestionList from './SuggestionList';

const SearchDropdown = ({ onSelect }) => {
  const { query, setQuery, performSearch, suggestions, popularSearches, searchHistory, clearHistory } = useSearch();
  const navigate = useNavigate();

  const handleItemClick = (text) => {
    setQuery(text);
    performSearch(text);
    onSelect();
    navigate(`/student/search?q=${encodeURIComponent(text)}`);
  };

  
  const safeSuggestions = Array.isArray(suggestions) ? suggestions : [];
  const safeHistory = Array.isArray(searchHistory) ? searchHistory : [];
  const safePopular = Array.isArray(popularSearches) ? popularSearches : [];

  if (query.length > 2) {
    return (
      <div className="p-2">
        {safeSuggestions.length > 0 ? (
          <SuggestionList suggestions={safeSuggestions} onItemClick={handleItemClick} />
        ) : (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400">
            No suggestions found for "{query}"
          </div>
        )}
      </div>
    );
  }

  
  return (
    <div className="flex flex-col md:flex-row p-2">
      {}
      <div className="flex-1 p-2 md:border-r border-gray-100 dark:border-gray-700">
        <div className="flex justify-between items-center mb-3 px-2">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recent Searches</h4>
          {safeHistory.length > 0 && (
            <button 
              onClick={(e) => { e.preventDefault(); clearHistory(); }}
              className="text-xs text-blue-500 hover:text-blue-600"
            >
              Clear All
            </button>
          )}
        </div>
        {safeHistory.length > 0 ? (
          <ul>
            {safeHistory.map((item, idx) => (
              <li key={item._id || idx} className="group flex items-center gap-1 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <button
                  type="button"
                  onClick={() => handleItemClick(item.query)}
                  className="flex-1 flex items-center gap-3 px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300"
                >
                  <FiClock className="text-gray-400 shrink-0" />
                  <span className="truncate flex-1">{item.query}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); clearHistory(item._id); }}
                  aria-label="Remove recent search"
                  className="opacity-0 group-hover:opacity-100 p-2 mr-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                >
                  <FiX className="text-gray-400" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-3 py-4 text-sm text-gray-400">No recent searches</div>
        )}
      </div>

      {}
      <div className="flex-1 p-2">
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2">Popular Searches</h4>
        <div className="flex flex-wrap gap-2 px-2">
          {safePopular.map((term, idx) => (
            <button
              key={idx}
              onClick={() => handleItemClick(term)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 rounded-full text-sm transition-colors border border-transparent hover:border-blue-200 dark:hover:border-blue-800"
            >
              <FiTrendingUp className="text-xs" />
              {term}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchDropdown;
