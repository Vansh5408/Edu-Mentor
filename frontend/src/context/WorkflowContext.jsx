import React, { createContext, useContext, useState, useCallback } from 'react';
import { workflowApi } from '../services/workflowApi';
import { extractApiError } from '../utils/roleUtils';

const WorkflowContext = createContext();

export const useWorkflow = () => useContext(WorkflowContext);

export const WorkflowProvider = ({ children }) => {
  const [workflows, setWorkflows] = useState([]);
  const [executions, setExecutions] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWorkflows = useCallback(async () => {
    try {
      setLoading(true);
      const res = await workflowApi.getWorkflows();
      setWorkflows(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load workflows'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchExecutions = useCallback(async () => {
    try {
      const res = await workflowApi.getExecutionHistory();
      setExecutions(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchApprovals = useCallback(async () => {
    try {
      const res = await workflowApi.getApprovals();
      setApprovals(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await workflowApi.getAnalytics();
      setAnalytics(res?.data || null);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const executeWorkflow = useCallback(async (id, payload) => {
    try {
      setLoading(true);
      await workflowApi.executeWorkflow(id, payload);
      await fetchExecutions();
    } catch (err) {
      setError(extractApiError(err, 'Failed to execute workflow'));
    } finally {
      setLoading(false);
    }
  }, [fetchExecutions]);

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
