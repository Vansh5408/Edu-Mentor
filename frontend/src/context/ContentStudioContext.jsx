import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";

const ContentStudioContext = createContext(null);

export const useContentStudio = () => {
  const context = useContext(ContentStudioContext);
  if (!context) throw new Error('useContentStudio must be used within ContentStudioProvider');
  return context;
};

export const ContentStudioProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [drafts, setDrafts] = useState([]);
  const [activeDraft, setActiveDraft] = useState(null);
  
  const [media, setMedia] = useState([]);
  const [templates, setTemplates] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/content/projects');
      setProjects(res.data.data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const createProject = async (data) => {
    try {
      const res = await api.post('/content/projects', data);
      setProjects([res.data.data, ...projects]);
      return res.data.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const fetchDrafts = useCallback(async (projectId) => {
    setLoading(true);
    try {
      const res = await api.get(`/content/lessons?projectId=${projectId}`);
      setDrafts(res.data.data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  const createDraft = async (data) => {
    try {
      const res = await api.post('/content/lessons', data);
      setDrafts([...drafts, res.data.data]);
      return res.data.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const updateDraft = async (draftId, data) => {
    try {
      const res = await api.put(`/content/lessons/${draftId}`, data);
      setDrafts(drafts.map(d => d._id === draftId ? res.data.data : d));
      if (activeDraft?._id === draftId) setActiveDraft(res.data.data);
      return res.data.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const publishDraft = async (draftId) => {
    try {
      const res = await api.post('/content/publish', { draftId });
      return res.data;
    } catch (err) { setError(err.message); throw err; }
  };

  const fetchMedia = useCallback(async () => {
    try {
      const res = await api.get('/content/media');
      setMedia(res.data.data);
    } catch (err) { setError(err.message); }
  }, []);

  const value = {
    projects, activeProject, setActiveProject,
    drafts, activeDraft, setActiveDraft,
    media, templates, loading, error,
    fetchProjects, createProject,
    fetchDrafts, createDraft, updateDraft, publishDraft,
    fetchMedia
  };

  return <ContentStudioContext.Provider value={value}>{children}</ContentStudioContext.Provider>;
};
