import React, { useEffect, useState } from 'react';
import { usePrivacy } from '../../context/PrivacyContext';

const DataRequests = () => {
  const { requests, fetchRequests, createRequest } = usePrivacy();
  const safeRequests = Array.isArray(requests) ? requests : [];
  const [requestType, setRequestType] = useState('Download Data');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');
    try {
      await createRequest(requestType, details);
      setDetails('');
      setSubmitSuccess('Data request submitted.');
    } catch (err) {
      setSubmitError(err?.response?.data?.message || err?.message || 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Data Access Requests (DSAR)</h1>
        <p className="text-gray-500 mt-2">Submit requests to view, download, update, or delete your personal data.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="font-semibold text-lg text-gray-800 mb-4">Submit a New Request</h2>
        <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
          <div>
            <label className="block text-sm font-medium text-gray-700">Request Type</label>
            <select value={requestType} onChange={(e) => setRequestType(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md p-2">
              <option value="Download Data">Download My Data</option>
              <option value="Delete Data">Delete My Data</option>
              <option value="Update Data">Update My Data</option>
              <option value="Privacy Inquiry">General Privacy Inquiry</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Additional Details</label>
            <textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={4} className="mt-1 block w-full border border-gray-300 rounded-md p-2" placeholder="Please provide specific details to help us process your request..." />
          </div>
          {submitError && <p className="text-sm text-red-600">{submitError}</p>}
          {submitSuccess && <p className="text-sm text-green-600">{submitSuccess}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h2 className="font-semibold text-lg text-gray-800">Your Recent Requests</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {safeRequests.map((req, idx) => (
            <div key={req._id || idx} className="p-6 flex justify-between items-center hover:bg-gray-50 transition">
              <div>
                <div className="font-medium text-gray-900">{req.requestType}</div>
                <div className="text-sm text-gray-500 mt-1">{formatDate(req.createdAt)}</div>
              </div>
              <div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  req.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                  req.status === 'Approved' || req.status === 'Fulfilled' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {req.status}
                </span>
              </div>
            </div>
          ))}
          {safeRequests.length === 0 && (
            <div className="p-8 text-center text-gray-500">No requests submitted yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataRequests;
