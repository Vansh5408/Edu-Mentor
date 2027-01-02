import React, { useEffect } from 'react';
import { usePrivacy } from '../../context/PrivacyContext';

const PrivacyAudit = () => {
  const { auditLogs, fetchAuditLogs } = usePrivacy();
  const safeAuditLogs = Array.isArray(auditLogs) ? auditLogs : [];

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  const formatDateTime = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Privacy Audit Logs</h1>
        <p className="text-gray-500 mt-2">Immutable record of all data access, consent changes, and policy modifications.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-6 py-3">Action Type</th>
                <th className="px-6 py-3">Resource</th>
                <th className="px-6 py-3">User ID</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {safeAuditLogs.map((log, idx) => (
                <tr key={log._id || idx} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4">{formatDateTime(log.createdAt)}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{log.actionType}</td>
                  <td className="px-6 py-4">{log.resourceType}</td>
                  <td className="px-6 py-4">{log.userId}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${log.status === 'Success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
              {safeAuditLogs.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No audit logs found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PrivacyAudit;
