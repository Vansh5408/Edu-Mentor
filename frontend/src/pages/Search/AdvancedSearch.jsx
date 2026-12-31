import React, { useState } from 'react';
import { useSearch } from '../../context/SearchContext';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiSliders } from 'react-icons/fi';

const AdvancedSearch = () => {
  const { setQuery, setFilters, performSearch } = useSearch();
  const navigate = useNavigate();

  const [localQuery, setLocalQuery] = useState('');
  const [localFilters, setLocalFilters] = useState({
    entityType: '',
    difficulty: '',
    language: '',
    rating: 0
  });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setLocalFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Clean empty filters
    const cleanFilters = Object.fromEntries(Object.entries(localFilters).filter(([_, v]) => v !== '' && v !== 0));
    
    setQuery(localQuery);
    setFilters(cleanFilters);
    performSearch(localQuery, cleanFilters);
    navigate(`/student/search?q=${encodeURIComponent(localQuery)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <FiSliders className="text-5xl text-blue-500 mx-auto mb-4" />
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">Advanced Search</h1>
          <p className="mt-4 text-lg text-gray-500">Fine-tune your search to find exactly what you need.</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
          <form onSubmit={handleSearch} className="p-8 space-y-8">
            
            {}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Search Terms</label>
              <div className="relative">
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                  placeholder="Keywords, course names, instructors..."
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg py-3 pl-12 pr-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Category</label>
                <select 
                  name="entityType"
                  value={localFilters.entityType}
                  onChange={handleFilterChange}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg py-3 px-4 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Any Category</option>
                  <option value="Course">Courses</option>
                  <option value="Lesson">Lessons</option>
                  <option value="Teacher">Teachers</option>
                  <option value="Quiz">Quizzes</option>
                </select>
              </div>

              {}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Difficulty Level</label>
                <select 
                  name="difficulty"
                  value={localFilters.difficulty}
                  onChange={handleFilterChange}
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-lg py-3 px-4 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Any Difficulty</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="pt-4">
              <button 
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all"
              >
                Search Knowledge Base
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdvancedSearch;
