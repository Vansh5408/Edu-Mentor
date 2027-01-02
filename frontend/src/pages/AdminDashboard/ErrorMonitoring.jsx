import React, { useState } from 'react';
import { useMonitoring } from '../../context/MonitoringContext';
import { AlertCircle, Bug, CheckCircle, Search, Filter } from 'lucide-react';

const ErrorMonitoring = () => {
  const { errors, loading } = useMonitoring();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterHandled, setFilterHandled] = useState('All');

  if (loading) return <div className="p-8 text-center text-gray-500">Loading Error Logs...</div>;

  const safeErrors = Array.isArray(errors) ? errors : [];
  const filteredErrors = safeErrors.filter((err) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      (err?.message || '').toLowerCase().includes(query) ||
      (err?.errorClass || '').toLowerCase().includes(query);
    const matchesHandled = filterHandled === 'All' ? true : filterHandled === 'Handled' ? err?.handled : !err?.handled;
    return matchesSearch && matchesHandled;
  });

  const unhandledCount = safeErrors.filter((e) => !e?.handled).length;

  const formatTimestamp = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Bug className="w-8 h-8 mr-3 text-red-500" />
            Error Tracker
          </h1>
          <p className="text-gray-500 mt-2">Monitor unhandled exceptions, API failures, and system errors.</p>
        </div>
        <div className={`px-4 py-2 rounded-xl flex items-center space-x-2 border ${unhandledCount > 0 ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
          {unhandledCount > 0 ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
          <span className="font-bold">{unhandledCount} Unhandled Errors</span>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col h-[70vh]">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
          <div className="relative w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text"
              placeholder="Search error messages or classes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select 
              value={filterHandled} 
              onChange={(e) => setFilterHandled(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm rounded-lg px-3 py-2 outline-none"
            >
              <option value="All">All Errors</option>
              <option value="Unhandled">Unhandled Only</option>
              <option value="Handled">Handled Only</option>
            </select>
          </div>
        </div>
        
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-white dark:bg-gray-800 shadow-sm z-10">
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Class</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Message & Context</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Service</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Timestamp</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredErrors.map(err => (
                <tr key={err._id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                  <td className="p-4 align-top">
                    <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-bold rounded-md font-mono">
                      {err.errorClass}
                    </span>
                  </td>
                  <td className="p-4 align-top">
                    <div className="font-medium text-gray-900 dark:text-white mb-1">{err.message}</div>
                    {err.requestContext?.url && (
                      <div className="text-xs text-gray-500 font-mono flex flex-wrap gap-2 mt-2">
                        <span className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">{err.requestContext.method}</span>
                        <span>{err.requestContext.url}</span>
                      </div>
                    )}
                  </td>
                  <td className="p-4 align-top text-sm text-gray-600 dark:text-gray-300">
                    {err.serviceName}
                  </td>
                  <td className="p-4 align-top text-sm text-gray-500">
                    {formatTimestamp(err.timestamp)}
                  </td>
                  <td className="p-4 align-top">
                    {err.handled ? 
                      <span className="flex items-center text-xs text-green-600 font-medium"><CheckCircle className="w-3 h-3 mr-1" /> Handled</span> : 
                      <span className="flex items-center text-xs text-red-600 font-medium"><AlertCircle className="w-3 h-3 mr-1" /> Unhandled</span>
                    }
                  </td>
                </tr>
              ))}
              {filteredErrors.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-gray-500">No errors match the current filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ErrorMonitoring;
