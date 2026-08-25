import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";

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
      const qs = new URLSearchParams(queryParams).toString();
      const res = await api.get(`/library/search?${qs}`);
      setSearchResults(res.data.results);
      return res.data;
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const fetchRecommendations = useCallback(async () => {
    try {
      const res = await api.get('/library/recommendations');
      setRecommendations(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const fetchCollections = useCallback(async () => {
    try {
      const res = await api.get('/library/collections');
      setCollections(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const toggleBookmark = async (resourceId) => {
    try {
      const res = await api.post('/library/bookmark', { resourceId });
      
      return res.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const uploadResource = async (formData) => {
    setLoading(true);
    try {
      
      const res = await api.post('/library/resources', formData);
      return res.data.data;
    } catch (err) { setError(err.message); throw err; }
    finally { setLoading(false); }
  };

  const fetchKnowledgeBase = useCallback(async () => {
    try {
      const res = await api.get('/library/articles');
      setKnowledgeArticles(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const value = {
    searchResults, recommendations, collections, knowledgeArticles,
    loading, error,
    searchResources, fetchRecommendations, fetchCollections, toggleBookmark, uploadResource, fetchKnowledgeBase
  };

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
};
