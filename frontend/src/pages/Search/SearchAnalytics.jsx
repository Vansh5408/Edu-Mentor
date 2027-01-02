import React, { useEffect, useRef } from 'react';
import { useSearch } from '../../context/SearchContext';

const SearchAnalytics = () => {
  const { analytics, fetchAnalytics, loading } = useSearch();
  const fetchedRef = useRef(false);
  const safeAnalytics = Array.isArray(analytics) ? analytics : [];

  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      fetchAnalytics();
    }
  }, [fetchAnalytics]);

  const formatDate = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Search Analytics</h1>
        <p className="text-gray-500 mt-2">Monitor search trends, failure rates, and popular learning intents.</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading analytics...</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Queries</th>
                <th className="px-6 py-3">Failed (0 Results)</th>
                <th className="px-6 py-3">Avg Latency (ms)</th>
              </tr>
            </thead>
            <tbody>
              {safeAnalytics.map((stat, i) => (
                <tr key={stat._id || i} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4">{formatDate(stat.date)}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">{(Number(stat.totalQueries) || 0).toLocaleString()}</td>
                  <td className="px-6 py-4 text-red-600 font-medium">{(Number(stat.failedQueries) || 0).toLocaleString()}</td>
                  <td className="px-6 py-4">{(Number(stat.avgLatencyMs) || 0).toFixed(1)}</td>
                </tr>
              ))}
              {safeAnalytics.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-gray-500">No analytics data available yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SearchAnalytics;
