import React, { createContext, useContext, useState, useCallback } from 'react';
import { searchApi } from '../services/searchApi';
import { extractApiError } from '../utils/roleUtils';

const SearchContext = createContext();

export const useSearchContext = () => useContext(SearchContext);
export const useSearch = useSearchContext;

export const SearchProvider = ({ children }) => {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({});
  const [sortBy, setSortBy] = useState('relevance');
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10 });
  const [results, setResults] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [popularSearches, setPopularSearches] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [knowledgeGraph, setKnowledgeGraph] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const performSearch = useCallback(async (q, activeFilters = filters, activeSort = sortBy) => {
    const trimmed = typeof q === 'string' ? q.trim() : '';
    if (!trimmed) {
      setResults([]);
      setPagination((prev) => ({ ...prev, total: 0, page: 1 }));
      setError(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await searchApi.globalSearch(trimmed, { ...activeFilters, sortBy: activeSort });
      const payload = res?.data;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.results)
          ? payload.results
          : [];
      setResults(list);
      setPagination((prev) => ({
        ...prev,
        total: payload?.total ?? list.length,
        page: payload?.page ?? 1,
      }));
      setSearchHistory((prev) => {
        const filtered = prev.filter((item) => item.query !== trimmed);
        return [{ _id: String(Date.now()), query: trimmed, createdAt: new Date().toISOString() }, ...filtered].slice(0, 20);
      });
    } catch (err) {
      setError(extractApiError(err, 'Failed to search'));
      setResults([]);
      setPagination((prev) => ({ ...prev, total: 0 }));
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy]);

  const clearHistory = useCallback((id) => {
    if (id) {
      setSearchHistory((prev) => prev.filter((item) => item._id !== id));
    } else {
      setSearchHistory([]);
    }
  }, []);

  const fetchSuggestions = useCallback(async (q) => {
    if (!q || !q.trim()) return setSuggestions([]);
    try {
      const res = await searchApi.getSuggestions(q.trim());
      setSuggestions(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setSuggestions([]);
    }
  }, []);

  const fetchKnowledgeGraph = useCallback(async (nodeId) => {
    try {
      setLoading(true);
      const res = await searchApi.getKnowledgeGraph(nodeId);
      setKnowledgeGraph(res?.data ?? null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRecommendations = useCallback(async (nodeId) => {
    try {
      const res = await searchApi.getRecommendations(nodeId);
      setRecommendations(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setRecommendations([]);
    }
  }, []);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const res = await searchApi.getAnalytics();
      setAnalytics(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setAnalytics([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <SearchContext.Provider value={{
      query, setQuery,
      filters, setFilters,
      sortBy, setSortBy,
      pagination,
      results,
      suggestions,
      popularSearches, setPopularSearches,
      searchHistory, clearHistory,
      knowledgeGraph,
      recommendations,
      analytics,
      loading,
      error,
      performSearch,
      fetchSuggestions,
      fetchKnowledgeGraph,
      fetchRecommendations,
      fetchAnalytics
    }}>
      {children}
    </SearchContext.Provider>
  );
};
