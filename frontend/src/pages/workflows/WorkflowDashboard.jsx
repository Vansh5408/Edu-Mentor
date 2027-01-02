import React, { useEffect } from 'react';
import { useWorkflow } from '../../context/WorkflowContext';
import { Link } from 'react-router-dom';

const WorkflowDashboard = () => {
  const { workflows, analytics, loading, error, fetchWorkflows, fetchAnalytics } = useWorkflow();
  const safeWorkflows = Array.isArray(workflows) ? workflows : [];
  const successRateNum = Number(analytics?.successRate);

  useEffect(() => {
    fetchWorkflows();
    fetchAnalytics();
  }, [fetchWorkflows, fetchAnalytics]);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading Dashboard...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Automation Workflows</h1>
          <p className="text-gray-500">Manage your business processes and automated tasks.</p>
        </div>
        <Link to="/workflows/builder" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition shadow">
          + Create Workflow
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-sm text-gray-500 font-medium mb-1">Total Executions</div>
          <div className="text-3xl font-bold text-gray-900">{analytics?.totalExecutions ?? 0}</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-sm text-gray-500 font-medium mb-1">Success Rate</div>
          <div className="text-3xl font-bold text-green-600">
            {Number.isFinite(successRateNum) ? `${successRateNum.toFixed(1)}%` : '—'}
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-sm text-gray-500 font-medium mb-1">Failed Executions</div>
          <div className="text-3xl font-bold text-red-600">{analytics?.failedExecutions ?? 0}</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-sm text-gray-500 font-medium mb-1">Active Workflows</div>
          <div className="text-3xl font-bold text-indigo-600">{safeWorkflows.filter((w) => w?.isActive).length}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-lg">Your Workflows</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {safeWorkflows.map((wf, idx) => (
            <div key={wf._id || idx} className="p-6 flex justify-between items-center hover:bg-gray-50 transition">
              <div>
                <div className="font-medium text-gray-900">{wf.name}</div>
                <div className="text-sm text-gray-500 mt-1">Trigger: <span className="bg-gray-100 px-2 py-0.5 rounded text-xs">{wf.triggerEvent}</span></div>
              </div>
              <div className="flex gap-3">
                <Link to={`/workflows/builder/${wf._id}`} className="text-indigo-600 hover:text-indigo-900 font-medium text-sm">Edit</Link>
              </div>
            </div>
          ))}
          {safeWorkflows.length === 0 && (
            <div className="p-8 text-center text-gray-500">No workflows found. Create one to get started.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkflowDashboard;
