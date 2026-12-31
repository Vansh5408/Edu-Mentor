import React from 'react';
import { FiActivity } from 'react-icons/fi';
import { useAdmin } from '../contexts/AdminContext';

const AuditLogs = () => {
  const { auditLogs, loading, error } = useAdmin();

  if (loading) return <div className="p-8 text-slate-500 font-medium">Loading audit logs...</div>;

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">System Audit Logs</h1>
        <p className="text-slate-500 text-sm mt-1">Read-only history of sensitive administrative actions.</p>
      </div>

      {error && (
        <div className="mb-5 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left min-w-[650px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              <th className="p-4">Timestamp</th>
              <th className="p-4">Admin</th>
              <th className="p-4">Action</th>
              <th className="p-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {auditLogs.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-12 text-center text-slate-500">
                  <FiActivity className="mx-auto text-4xl text-slate-300 mb-3" />
                  <p className="font-semibold text-slate-700">No audit logs recorded yet.</p>
                </td>
              </tr>
            ) : (
              auditLogs.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-4 font-mono text-xs text-slate-500">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}
                  </td>
                  <td className="p-4 font-semibold text-slate-900">
                    {log.adminId?.fullName || log.adminId?.name || 'System'}
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 font-bold text-xs text-slate-700">
                      {log.actionType || log.action || 'Action'}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600">{log.details || '—'}</td>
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
