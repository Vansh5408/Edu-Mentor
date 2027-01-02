import React, { createContext, useContext, useState, useCallback } from 'react';
import api from "../services/apiClient";
import { extractApiError } from "../utils/roleUtils";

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
  const [templates] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/content/projects');
      setProjects(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch projects')); }
    finally { setLoading(false); }
  }, []);

  const createProject = async (data) => {
    try {
      const res = await api.post('/content/projects', data);
      const created = res?.data?.data;
      if (created) setProjects((prev) => [created, ...prev]);
      return created ?? null;
    } catch (err) { setError(extractApiError(err, 'Failed to create project')); throw err; }
  };

  const fetchDrafts = useCallback(async (projectId) => {
    setLoading(true);
    try {
      const res = await api.get(`/content/lessons?projectId=${encodeURIComponent(projectId)}`);
      setDrafts(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch drafts')); }
    finally { setLoading(false); }
  }, []);

  const createDraft = async (data) => {
    try {
      const res = await api.post('/content/lessons', data);
      const created = res?.data?.data;
      if (created) setDrafts((prev) => [...prev, created]);
      return created ?? null;
    } catch (err) { setError(extractApiError(err, 'Failed to create draft')); throw err; }
  };

  const updateDraft = async (draftId, data) => {
    try {
      const res = await api.put(`/content/lessons/${draftId}`, data);
      const updated = res?.data?.data;
      if (updated) {
        setDrafts((prev) => prev.map((d) => (d._id === draftId ? updated : d)));
        if (activeDraft?._id === draftId) setActiveDraft(updated);
      }
      return updated ?? null;
    } catch (err) { setError(extractApiError(err, 'Failed to update draft')); throw err; }
  };

  const publishDraft = async (draftId) => {
    try {
      const res = await api.post('/content/publish', { draftId });
      return res.data;
    } catch (err) { setError(extractApiError(err, 'Failed to publish draft')); throw err; }
  };

  const fetchMedia = useCallback(async () => {
    try {
      const res = await api.get('/content/media');
      setMedia(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) { setError(extractApiError(err, 'Failed to fetch media')); }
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
