import React, { useState, useRef, useEffect } from 'react';
import { useSearch } from '../../context/SearchContext';
import { useNavigate } from 'react-router-dom';
import SearchDropdown from './SearchDropdown';
import { FiSearch, FiX } from 'react-icons/fi';

const GlobalSearchBar = () => {
  const { query, setQuery, performSearch } = useSearch();
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setIsFocused(false);
      performSearch(query);
      navigate(`/student/search?q=${encodeURIComponent(query)}`);
    }
  };

  const handleClear = () => {
    setQuery('');
    // Keep focus or blur, let's keep it focused for new typing
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl z-50">
      <form onSubmit={handleSearch} className="relative flex items-center group">
        <div className="absolute left-4 text-gray-400 group-focus-within:text-blue-500 transition-colors">
            <FiSearch className="text-xl" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="Search for courses, lessons, teachers..."
          className="w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-full py-3.5 pl-12 pr-12 shadow-sm border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
        />
        {query && (
          <button 
            type="button" 
            onClick={handleClear}
            className="absolute right-4 p-1 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
          >
            <FiX className="text-sm" />
          </button>
        )}
      </form>
      
      {isFocused && (
        <div className="absolute top-full left-0 w-full mt-2 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <SearchDropdown onSelect={() => setIsFocused(false)} />
        </div>
      )}
    </div>
  );
};

export default GlobalSearchBar;
