import React, { useEffect } from 'react';
import { useWorkflow } from '../../context/WorkflowContext';

const ApprovalCenter = () => {
  const { approvals, fetchApprovals, loading, error } = useWorkflow();
  const safeApprovals = Array.isArray(approvals) ? approvals : [];

  useEffect(() => {
    fetchApprovals();
  }, [fetchApprovals]);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Approval Center</h1>

      <div className="mb-4 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl px-4 py-3 text-sm">
        Approval actions (Approve / Reject) are currently read-only because no approval mutation handler is connected in WorkflowContext yet.
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          {error}
        </div>
      )}
      
      {loading ? (
        <div className="text-center text-gray-500 p-8">Loading approvals...</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden divide-y">
          {safeApprovals.map((req, idx) => (
            <div key={req._id || idx} className="p-6 hover:bg-gray-50 transition">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-lg text-gray-900">{req.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{req.description || 'No description provided.'}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  req.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                  req.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {req.status}
                </span>
              </div>
              
              {req.status === 'PENDING' && (
                <div className="flex gap-3 mt-4 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    disabled
                    title="Approval action is not yet wired to WorkflowContext"
                    className="px-4 py-2 bg-green-600/40 text-white rounded-lg font-medium text-sm cursor-not-allowed"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled
                    title="Rejection action is not yet wired to WorkflowContext"
                    className="px-4 py-2 bg-red-600/40 text-white rounded-lg font-medium text-sm cursor-not-allowed"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
          
          {safeApprovals.length === 0 && (
            <div className="p-8 text-center text-gray-500">No pending approvals.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default ApprovalCenter;
