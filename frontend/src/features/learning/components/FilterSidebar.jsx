import React from 'react';
import { useLearning } from '../contexts/LearningContext';

const FilterSidebar = () => {
  const { filters, updateFilter, clearFilters } = useLearning();

  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const languages = ['All', 'English', 'Hindi', 'Hinglish'];

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hidden lg:block w-64 flex-shrink-0 sticky top-24 self-start">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-gray-900 text-lg">Filters</h3>
        <button 
          onClick={clearFilters}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          Clear All
        </button>
      </div>

      <div className="space-y-6">
        {}
        <div>
          <h4 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wider">Difficulty</h4>
          <div className="space-y-2">
            {difficulties.map(level => (
              <label key={level} className="flex items-center cursor-pointer group">
                <input 
                  type="radio" 
                  name="difficulty" 
                  value={level}
                  checked={filters.difficulty === level}
                  onChange={(e) => updateFilter('difficulty', e.target.value)}
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                />
                <span className={`ml-3 text-sm transition-colors ${filters.difficulty === level ? 'text-gray-900 font-medium' : 'text-gray-600 group-hover:text-gray-900'}`}>
                  {level}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="w-full h-px bg-gray-100"></div>

        {}
        <div>
          <h4 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wider">Language</h4>
          <div className="space-y-2">
            {languages.map(lang => (
              <label key={lang} className="flex items-center cursor-pointer group">
                <input 
                  type="radio" 
                  name="language" 
                  value={lang}
                  checked={filters.language === lang}
                  onChange={(e) => updateFilter('language', e.target.value)}
                  className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                />
                <span className={`ml-3 text-sm transition-colors ${filters.language === lang ? 'text-gray-900 font-medium' : 'text-gray-600 group-hover:text-gray-900'}`}>
                  {lang}
                </span>
              </label>
            ))}
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default FilterSidebar;
