import React, { useEffect } from 'react';
import { useAIOps } from '../../context/AIOpsContext';

const AIOpsDashboard = () => {
  const { dashboardMetrics, fetchDashboard, error } = useAIOps();

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (error && !dashboardMetrics) {
    return <div className="p-8 text-center text-red-600">{error}</div>;
  }

  if (!dashboardMetrics) return <div className="p-8 text-center text-gray-500">Loading Dashboard...</div>;

  const uptime = dashboardMetrics.uptimePercentage;
  const activeIncidents = dashboardMetrics.activeIncidents;
  const avgLatency = dashboardMetrics.avgLatencyMs;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">AIOps Dashboard</h1>
        <p className="text-gray-500 mt-2">Centralized command center for all AI models, usage, and safety across EduMentor.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="text-sm text-gray-500 font-medium mb-1">Active Services</div>
          <div className="text-3xl font-bold text-gray-900">{dashboardMetrics.activeServices ?? '—'}</div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="text-sm text-gray-500 font-medium mb-1">Active Models</div>
          <div className="text-3xl font-bold text-gray-900">{dashboardMetrics.activeModels ?? '—'}</div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="text-sm text-gray-500 font-medium mb-1">Total Requests (Today)</div>
          <div className="text-3xl font-bold text-indigo-600">{(Number(dashboardMetrics.totalRequestsToday) || 0).toLocaleString()}</div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="text-sm text-gray-500 font-medium mb-1">Estimated Cost (Today)</div>
          <div className="text-3xl font-bold text-red-600">${(Number(dashboardMetrics.estimatedCostToday) || 0).toFixed(2)}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
         <h2 className="text-xl font-bold mb-4">System Health</h2>
         <div className="flex items-center space-x-4">
           <div className="flex-1 bg-gray-100 rounded-lg p-4 text-center">
             <div className="text-green-500 font-bold text-xl">{uptime != null ? `${uptime}%` : '—'}</div>
             <div className="text-xs text-gray-500 uppercase mt-1">Uptime</div>
           </div>
           <div className="flex-1 bg-gray-100 rounded-lg p-4 text-center">
             <div className="text-blue-500 font-bold text-xl">{avgLatency != null ? `${avgLatency}ms` : '—'}</div>
             <div className="text-xs text-gray-500 uppercase mt-1">Avg Latency</div>
           </div>
           <div className="flex-1 bg-gray-100 rounded-lg p-4 text-center">
             <div className="text-red-500 font-bold text-xl">{activeIncidents != null ? activeIncidents : '—'}</div>
             <div className="text-xs text-gray-500 uppercase mt-1">Active Incidents</div>
           </div>
         </div>
      </div>
    </div>
  );
};

export default AIOpsDashboard;
