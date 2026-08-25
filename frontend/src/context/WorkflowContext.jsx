import React, { createContext, useContext, useState, useEffect } from 'react';
import { workflowApi } from '../services/workflowApi';

const WorkflowContext = createContext();

export const useWorkflow = () => useContext(WorkflowContext);

export const WorkflowProvider = ({ children }) => {
  const [workflows, setWorkflows] = useState([]);
  const [executions, setExecutions] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWorkflows = async () => {
    try {
      setLoading(true);
      const res = await workflowApi.getWorkflows();
      setWorkflows(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load workflows');
    } finally {
      setLoading(false);
    }
  };

  const fetchExecutions = async () => {
    try {
      const res = await workflowApi.getExecutionHistory();
      setExecutions(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchApprovals = async () => {
    try {
      const res = await workflowApi.getApprovals();
      setApprovals(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await workflowApi.getAnalytics();
      setAnalytics(res.data || null);
    } catch (err) {
      console.error(err);
    }
  };

  const executeWorkflow = async (id, payload) => {
    try {
      setLoading(true);
      await workflowApi.executeWorkflow(id, payload);
      await fetchExecutions();
    } catch (err) {
      setError(err.message || 'Failed to execute workflow');
    } finally {
      setLoading(false);
    }
  };

  return (
    <WorkflowContext.Provider value={{
      workflows,
      executions,
      approvals,
      analytics,
      loading,
      error,
      fetchWorkflows,
      fetchExecutions,
      fetchApprovals,
      fetchAnalytics,
      executeWorkflow,
    }}>
      {children}
    </WorkflowContext.Provider>
  );
};
