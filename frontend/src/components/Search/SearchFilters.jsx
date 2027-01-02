import React from 'react';
import { useSearch } from '../../context/SearchContext';
import { FiFilter, FiX } from 'react-icons/fi';

const SearchFilters = ({ className = "" }) => {
  const { filters, setFilters, performSearch, query } = useSearch();

  const safeFilters = filters && typeof filters === 'object' ? filters : {};

  const handleFilterChange = (key, value) => {
    const newFilters = { ...safeFilters };
    if (key === 'rating' && Number(value) <= 0) {
      delete newFilters[key];
    } else if (value) {
      newFilters[key] = value;
    } else {
      delete newFilters[key];
    }
    setFilters(newFilters);
    performSearch(query, newFilters);
  };

  const clearFilters = () => {
    setFilters({});
    performSearch(query, {});
  };

  const activeFilterCount = Object.keys(safeFilters).length;

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-gray-900 dark:text-white font-semibold">
          <FiFilter />
          <h3>Filters</h3>
        </div>
        {activeFilterCount > 0 && (
          <button 
            onClick={clearFilters}
            className="text-sm text-blue-500 hover:text-blue-600 font-medium"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-6">
        {}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
          <select 
            value={safeFilters.entityType || ''} 
            onChange={(e) => handleFilterChange('entityType', e.target.value)}
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg p-2.5 text-sm focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Categories</option>
            <option value="Course">Courses</option>
            <option value="Lesson">Lessons</option>
            <option value="Teacher">Teachers</option>
            <option value="Quiz">Quizzes</option>
          </select>
        </div>

        {}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Difficulty</label>
          <div className="space-y-2">
            {['Beginner', 'Intermediate', 'Advanced'].map(level => (
              <label key={level} className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="difficulty"
                  value={level}
                  checked={safeFilters.difficulty === level}
                  onChange={(e) => handleFilterChange('difficulty', e.target.value)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">{level}</span>
              </label>
            ))}
          </div>
        </div>

        {}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Minimum Rating</label>
          <input 
            type="range" 
            min="0" max="5" step="0.5"
            value={safeFilters.rating || 0}
            onChange={(e) => handleFilterChange('rating', e.target.value)}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
          />
          <div className="text-xs text-gray-500 mt-1">{safeFilters.rating || 0} Stars & Up</div>
        </div>
      </div>
    </div>
  );
};

export default SearchFilters;
