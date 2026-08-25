import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import * as communityAPI from '../services/Community/communityService';



const CommunityContext = createContext();

export const useCommunity = () => useContext(CommunityContext);

export const CommunityProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [currentPost, setCurrentPost] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1 });
  const [filters, setFilters] = useState({ category: '', search: '', sortBy: 'newest' });

  const fetchPosts = useCallback(async (currentFilters = filters, page = 1) => {
    setLoading(true);
    try {
      const res = await communityAPI.getPosts({ ...currentFilters, page, limit: pagination.limit });
      setPosts(res.data.posts);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.limit]);

  const fetchPostDetails = useCallback(async (id) => {
    setLoading(true);
    try {
      const res = await communityAPI.getPostDetails(id);
      setCurrentPost(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch post details');
    } finally {
      setLoading(false);
    }
  }, []);

  const createNewPost = async (data) => {
    try {
      await communityAPI.createPost(data);
      fetchPosts(); 
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
      return false;
    }
  };

  const addPostAnswer = async (postId, data) => {
    try {
      await communityAPI.addAnswer(postId, data);
      fetchPostDetails(postId); 
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add answer');
      return false;
    }
  };

  const toggleVote = async (entityId, entityType, voteType) => {
    try {
      await communityAPI.voteEntity(entityId, entityType, voteType);
      
      
      if (currentPost && (currentPost.post._id === entityId || currentPost.answers.some(a => a._id === entityId))) {
         fetchPostDetails(currentPost.post._id);
      } else {
         fetchPosts();
      }
    } catch (err) {
      console.error('Vote failed', err);
    }
  };

  const markAnswerAccepted = async (postId, answerId) => {
    try {
      await communityAPI.acceptAnswer(postId, answerId);
      fetchPostDetails(postId);
    } catch (err) {
      console.error('Accept answer failed', err);
    }
  };

  const requestAIAssistance = async (postId) => {
    try {
      await communityAPI.askAIAssistant(postId, '');
      fetchPostDetails(postId);
    } catch (err) {
      console.error('AI Request failed', err);
    }
  };

  return (
    <CommunityContext.Provider value={{
      posts,
      currentPost,
      loading,
      error,
      pagination,
      filters,
      setFilters,
      fetchPosts,
      fetchPostDetails,
      createNewPost,
      addPostAnswer,
      toggleVote,
      markAnswerAccepted,
      requestAIAssistance
    }}>
      {children}
    </CommunityContext.Provider>
  );
};
