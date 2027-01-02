import React, { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSearch } from '../../context/SearchContext';
import SearchFilters from '../../components/Search/SearchFilters';
import SearchResultCard from '../../components/Search/SearchResultCard';
import GlobalSearchBar from '../../components/Search/GlobalSearchBar';
import { FiAlertCircle, FiLoader } from 'react-icons/fi';

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q');
  const lastFetchedQRef = useRef(undefined);
  
  const { 
    query, setQuery, setFilters, performSearch, results, loading, pagination, setSortBy, sortBy, error 
  } = useSearch();

  const safeResults = Array.isArray(results) ? results : [];
  const totalResults = pagination?.total ?? 0;

  useEffect(() => {
    const normalizedQ = q ?? '';
    if (lastFetchedQRef.current !== normalizedQ) {
      lastFetchedQRef.current = normalizedQ;
      setQuery(normalizedQ);
      performSearch(normalizedQ);
    }
  }, [q, setQuery, performSearch]);

  const handleSortChange = (e) => {
    const newSort = e.target.value;
    setSortBy(newSort);
    performSearch(query, undefined, newSort);
  };

  const handleClearAll = () => {
    lastFetchedQRef.current = '';
    setQuery('');
    setFilters({});
    setSearchParams({});
    performSearch('', {});
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col items-center mb-8">
          <GlobalSearchBar />
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="w-full lg:w-1/4">
            <SearchFilters className="sticky top-24" />
          </div>

          {/* Results Area */}
          <div className="w-full lg:w-3/4">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-0">
                {q ? `Results for "${q}"` : 'All Results'} 
                <span className="text-sm font-normal text-gray-500 ml-2">({totalResults} found)</span>
              </h2>
              
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Sort by:</span>
                <select 
                  value={sortBy}
                  onChange={handleSortChange}
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 text-sm focus:ring-blue-500"
                >
                  <option value="relevance">Most Relevant</option>
                  <option value="popular">Most Popular</option>
                  <option value="newest">Newest</option>
                  <option value="highest_rated">Highest Rated</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <FiLoader className="text-4xl text-blue-500 animate-spin mb-4" />
                <p className="text-gray-500">Searching the knowledge base...</p>
              </div>
            ) : safeResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
                {safeResults.map((result, i) => (
                  <SearchResultCard key={result._id || i} result={result} />
                ))}
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                <FiAlertCircle className="text-5xl text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No results found</h3>
                <p className="text-gray-500 mb-6">We couldn't find any matches for your search. Try adjusting your filters or search terms.</p>
                <button 
                  onClick={handleClearAll}
                  className="px-6 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg font-medium hover:bg-blue-100 transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchResults;
