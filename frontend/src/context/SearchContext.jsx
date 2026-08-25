import React, { createContext, useContext, useState, useEffect } from 'react';
import { searchApi } from '../services/searchApi';

const SearchContext = createContext();

export const useSearchContext = () => useContext(SearchContext);
export const useSearch = useSearchContext;

export const SearchProvider = ({ children }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [knowledgeGraph, setKnowledgeGraph] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const performSearch = async (q, filters = {}) => {
    try {
      setLoading(true);
      const res = await searchApi.globalSearch(q, filters);
      setResults(res.data);
    } catch (err) {
      setError(err.message || 'Failed to search');
    } finally {
      setLoading(false);
    }
  };

  const fetchSuggestions = async (q) => {
    if (!q) return setSuggestions([]);
    try {
      const res = await searchApi.getSuggestions(q);
      setSuggestions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchKnowledgeGraph = async (nodeId) => {
    try {
      setLoading(true);
      const res = await searchApi.getKnowledgeGraph(nodeId);
      setKnowledgeGraph(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async (nodeId) => {
     try {
       const res = await searchApi.getRecommendations(nodeId);
       setRecommendations(res.data);
     } catch (err) {
       console.error(err);
     }
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await searchApi.getAnalytics();
      setAnalytics(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SearchContext.Provider value={{
      query, setQuery,
      results,
      suggestions,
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
