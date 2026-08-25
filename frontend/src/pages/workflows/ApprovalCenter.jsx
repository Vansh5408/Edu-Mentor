import React, { useEffect } from 'react';
import { useWorkflow } from '../../context/WorkflowContext';

const ApprovalCenter = () => {
  const { approvals, fetchApprovals, loading } = useWorkflow();

  useEffect(() => {
    fetchApprovals();
  }, []);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Approval Center</h1>
      
      {loading ? (
        <div className="text-center text-gray-500 p-8">Loading approvals...</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden divide-y">
          {approvals.map(req => (
            <div key={req._id} className="p-6 hover:bg-gray-50 transition">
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
                  <button className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium text-sm transition">Approve</button>
                  <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium text-sm transition">Reject</button>
                </div>
              )}
            </div>
          ))}
          
          {approvals.length === 0 && (
            <div className="p-8 text-center text-gray-500">No pending approvals.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default ApprovalCenter;
