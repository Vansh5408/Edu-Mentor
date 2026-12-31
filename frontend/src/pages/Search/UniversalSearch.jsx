import React, { useEffect, useRef, useState } from 'react';
import { useSearchContext } from '../../context/SearchContext';

const UniversalSearch = () => {
  const { query, setQuery, results, suggestions, performSearch, fetchSuggestions, loading } = useSearchContext();
  const [searchInput, setSearchInput] = useState(query);
  const lastQueriedRef = useRef('');

  useEffect(() => {
    if (searchInput.length > 2 && lastQueriedRef.current !== searchInput) {
      lastQueriedRef.current = searchInput;
      fetchSuggestions(searchInput);
    }
  }, [searchInput, fetchSuggestions]);

  const handleSearch = (e) => {
    e.preventDefault();
    setQuery(searchInput);
    performSearch(searchInput);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Intelligent Search</h1>
        <p className="text-gray-500 mb-8">Search across courses, notes, and communities using natural language.</p>
        
        <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
          <input 
            type="text" 
            className="w-full px-6 py-4 text-lg rounded-full border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="e.g. 'Find difficult class 10 maths problems'"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button 
            type="submit" 
            className="absolute right-2 top-2 bg-indigo-600 text-white px-6 py-2 rounded-full hover:bg-indigo-700 transition"
          >
            Search
          </button>
          
          {suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 mt-2 rounded-xl shadow-lg z-10 text-left overflow-hidden">
              {suggestions.map((sug, i) => (
                <div key={i} className="px-4 py-2 hover:bg-gray-50 cursor-pointer" onClick={() => { setSearchInput(sug); performSearch(sug); }}>
                  {sug}
                </div>
              ))}
            </div>
          )}
        </form>
      </div>

      {loading && <div className="text-center text-gray-500">Searching...</div>}
      
      {!loading && results.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Results for "{query}"</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.map(res => (
              <div key={res._id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-indigo-600 font-bold uppercase mb-1">{res.docType}</div>
                  <h3 className="text-lg font-bold text-gray-900">{res.title}</h3>
                  <p className="text-gray-600 text-sm mt-2 line-clamp-2">{res.description}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <span className="text-xs text-gray-500">Quality Score: {res.qualityScore}</span>
                  <button className="text-indigo-600 text-sm font-medium hover:underline">View Resource &rarr;</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default UniversalSearch;
