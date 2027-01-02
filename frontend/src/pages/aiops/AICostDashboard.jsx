import React, { useEffect } from 'react';
import { useAIOps } from '../../context/AIOpsContext';

const AICostDashboard = () => {
  const { usageMetrics, fetchUsage } = useAIOps();
  const safeUsageMetrics = Array.isArray(usageMetrics) ? usageMetrics : [];

  useEffect(() => {
    fetchUsage();
  }, [fetchUsage]);

  const formatDate = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">AI Cost Dashboard</h1>
        <p className="text-gray-500 mt-2">Monitor token consumption and estimated costs across all active AI services.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Aggregation Level</th>
                <th className="px-6 py-3">Requests</th>
                <th className="px-6 py-3">Total Tokens</th>
                <th className="px-6 py-3">Estimated Cost</th>
              </tr>
            </thead>
            <tbody>
              {safeUsageMetrics.map((metric, idx) => (
                <tr key={metric._id || idx} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4">{formatDate(metric.date)}</td>
                  <td className="px-6 py-4">{metric.aggregationLevel || '—'}</td>
                  <td className="px-6 py-4">{(Number(metric.totalRequests) || 0).toLocaleString()}</td>
                  <td className="px-6 py-4 font-mono">{(Number(metric.totalTokens) || 0).toLocaleString()}</td>
                  <td className="px-6 py-4 font-semibold text-red-600">${(Number(metric.totalCost) || 0).toFixed(4)}</td>
                </tr>
              ))}
              {safeUsageMetrics.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No cost data available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AICostDashboard;
