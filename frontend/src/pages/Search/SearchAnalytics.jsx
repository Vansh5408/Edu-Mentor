import React, { useEffect, useRef } from 'react';
import { useSearchContext } from '../../context/SearchContext';

const SearchAnalytics = () => {
  const { analytics, fetchAnalytics, loading } = useSearchContext();
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (!fetchedRef.current) {
      fetchedRef.current = true;
      fetchAnalytics();
    }
  }, [fetchAnalytics]);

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
              {analytics.map(stat => (
                <tr key={stat._id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4">{new Date(stat.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">{stat.totalQueries.toLocaleString()}</td>
                  <td className="px-6 py-4 text-red-600 font-medium">{stat.failedQueries.toLocaleString()}</td>
                  <td className="px-6 py-4">{stat.avgLatencyMs.toFixed(1)}</td>
                </tr>
              ))}
              {analytics.length === 0 && (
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
