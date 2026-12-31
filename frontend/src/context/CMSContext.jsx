import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from "../services/apiClient";

const CMSContext = createContext(null);

export const useCMS = () => {
  const context = useContext(CMSContext);
  if (!context) {
    throw new Error('useCMS must be used within a CMSProvider');
  }
  return context;
};

export const CMSProvider = ({ children }) => {
  const [pages, setPages] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [menus, setMenus] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPages = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/cms/pages');
      setPages(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching pages');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchBlogPosts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/blog');
      setBlogPosts(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching blog posts');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFAQs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/faqs');
      setFaqs(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching FAQs');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTestimonials = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/testimonials');
      setTestimonials(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching testimonials');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAnnouncements = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/announcements');
      setAnnouncements(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching announcements');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMenus = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/cms/menus');
      setMenus(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching menus');
    } finally {
      setLoading(false);
    }
  }, []);

  
  useEffect(() => {
    
    fetchMenus();
    fetchAnnouncements();
  }, [fetchMenus, fetchAnnouncements]);

  const value = {
    pages,
    blogPosts,
    categories,
    faqs,
    testimonials,
    announcements,
    menus,
    loading,
    error,
    fetchPages,
    fetchBlogPosts,
    fetchFAQs,
    fetchTestimonials,
    fetchAnnouncements,
    fetchMenus
  };

  return <CMSContext.Provider value={value}>{children}</CMSContext.Provider>;
};
