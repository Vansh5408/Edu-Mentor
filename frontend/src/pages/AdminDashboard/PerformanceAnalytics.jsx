import React, { useState } from 'react';
import { useMonitoring } from '../../context/MonitoringContext';
import { Activity, Clock, Server, Zap, Search } from 'lucide-react';

const PerformanceAnalytics = () => {
  const { performance, loading } = useMonitoring();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');

  if (loading) return <div className="p-8 text-center text-gray-500">Loading Performance Data...</div>;

  const safePerformance = Array.isArray(performance) ? performance : [];
  const filteredLogs = safePerformance.filter((log) => {
    const matchesSearch = (log?.operationName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'All' || log?.operationType === filterType;
    return matchesSearch && matchesType;
  });

  const avgLatency = filteredLogs.length > 0
    ? Math.round(filteredLogs.reduce((acc, log) => acc + (Number(log?.durationMs) || 0), 0) / filteredLogs.length)
    : 0;

  const slowQueries = filteredLogs.filter((log) => (Number(log?.durationMs) || 0) > 500).length;

  const formatTime = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleTimeString();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Zap className="w-8 h-8 mr-3 text-yellow-500" />
            Performance Analytics (APM)
          </h1>
          <p className="text-gray-500 mt-2">Monitor API latency, slow database queries, and background job performance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="text-gray-500 font-medium mb-4 flex items-center"><Clock className="w-5 h-5 mr-2" /> Avg Latency</div>
          <div className="text-4xl font-bold text-gray-900 dark:text-white">{avgLatency} ms</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="text-gray-500 font-medium mb-4 flex items-center"><Activity className="w-5 h-5 mr-2" /> Total Traces</div>
          <div className="text-4xl font-bold text-gray-900 dark:text-white">{filteredLogs.length}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="text-gray-500 font-medium mb-4 flex items-center text-red-500"><Server className="w-5 h-5 mr-2" /> Slow Operations (&gt;500ms)</div>
          <div className="text-4xl font-bold text-red-500">{slowQueries}</div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              placeholder="Search traces..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm rounded-lg px-3 py-2 outline-none"
          >
            <option value="All">All Types</option>
            <option value="API">API</option>
            <option value="Database">Database</option>
            <option value="Frontend">Frontend</option>
          </select>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Operation</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Type</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Duration</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Timestamp</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredLogs.map(log => (
                <tr key={log._id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                  <td className="p-4 font-mono text-sm text-gray-900 dark:text-white">{log.operationName}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-md">
                      {log.operationType}
                    </span>
                  </td>
                  <td className="p-4 text-sm">
                    <span className={`font-mono ${(Number(log.durationMs) || 0) > 500 ? 'text-red-500 font-bold' : (Number(log.durationMs) || 0) > 200 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {Number(log.durationMs) || 0} ms
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-500">{formatTime(log.timestamp)}</td>
                  <td className="p-4">
                    {log.success ? 
                      <span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span> : 
                      <span className="w-2 h-2 rounded-full bg-red-500 inline-block animate-pulse"></span>
                    }
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">No performance traces found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PerformanceAnalytics;
