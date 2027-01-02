import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

const LibraryContext = createContext(null);

export const useLibrary = () => {
  const context = useContext(LibraryContext);
  if (!context) throw new Error('useLibrary must be used within LibraryProvider');
  return context;
};

export const LibraryProvider = ({ children }) => {
  const [searchResults, setSearchResults] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [collections, setCollections] = useState([]);
  const [knowledgeArticles, setKnowledgeArticles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchResources = useCallback(async (queryParams) => {
    setLoading(true);
    try {
      const res = await api.get('/library/search', { params: queryParams });
      const results = res?.data?.results ?? res?.data?.data ?? [];
      setSearchResults(Array.isArray(results) ? results : []);
      return res.data;
    } catch (err) { setError(extractApiError(err, 'Failed to search library')); }
    finally { setLoading(false); }
  }, []);

  const fetchRecommendations = useCallback(async () => {
    try {
      const res = await api.get('/library/recommendations');
      setRecommendations(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch recommendations')); }
  }, []);

  const fetchCollections = useCallback(async () => {
    try {
      const res = await api.get('/library/collections');
      setCollections(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch collections')); }
  }, []);

  const toggleBookmark = async (resourceId) => {
    try {
      const res = await api.post('/library/bookmark', { resourceId });
      return res.data;
    } catch (err) { setError(extractApiError(err, 'Failed to update bookmark')); throw err; }
  };

  const uploadResource = async (formData) => {
    setLoading(true);
    try {
      const res = await api.post('/library/resources', formData);
      return res?.data?.data ?? null;
    } catch (err) { setError(extractApiError(err, 'Failed to upload resource')); throw err; }
    finally { setLoading(false); }
  };

  const fetchKnowledgeBase = useCallback(async () => {
    try {
      const res = await api.get('/library/articles');
      setKnowledgeArticles(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch articles')); }
  }, []);

  const value = {
    searchResults, recommendations, collections, knowledgeArticles,
    loading, error,
    searchResources, fetchRecommendations, fetchCollections, toggleBookmark, uploadResource, fetchKnowledgeBase
  };

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
};
