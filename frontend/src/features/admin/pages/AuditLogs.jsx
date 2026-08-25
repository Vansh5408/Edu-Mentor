import React from 'react';
import { useAdmin } from '../contexts/AdminContext';

const AuditLogs = () => {
  const { auditLogs, loading } = useAdmin();

  if (loading) return <div className="p-8">Loading logs...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">System Audit Logs</h1>
        <p className="text-gray-500 mt-1">Read-only history of sensitive administrative actions.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-semibold text-gray-600 text-sm">Timestamp</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Admin</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Action</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
            {auditLogs.length === 0 ? (
              <tr><td colSpan="4" className="p-8 text-center text-gray-500">No logs generated yet.</td></tr>
            ) : (
              auditLogs.map(log => (
                <tr key={log._id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-mono text-xs">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="p-4 font-medium">{log.adminId?.name || 'System'}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded bg-gray-100 font-bold text-xs">{log.actionType}</span>
                  </td>
                  <td className="p-4 text-gray-500">{log.details}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditLogs;
