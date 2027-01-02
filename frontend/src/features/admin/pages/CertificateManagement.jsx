import React, { useEffect, useState, useCallback } from 'react';
import { FiSearch, FiAlertTriangle, FiCheckCircle, FiAward } from 'react-icons/fi';
import { certificateApi } from '../../certificates/services/certificateApi';

const getSafeUrl = (url) => {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  return null;
};

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
};

const CertificateManagement = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchCerts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await certificateApi.getAllCertificatesAdmin();
      const list = res?.data?.data ?? [];
      setCertificates(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error(err);
      setCertificates([]);
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Unable to fetch certificates.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCerts();
  }, [fetchCerts]);

  const handleRevoke = async (id) => {
    if (!window.confirm('Are you sure you want to revoke this certificate? This action cannot be undone.')) return;
    try {
      await certificateApi.revokeCertificate(id);
      setFeedback({ type: 'success', text: 'Certificate revoked.' });
      fetchCerts();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to revoke certificate.' });
    }
  };

  const q = searchTerm.trim().toLowerCase();
  const filteredCerts = certificates.filter((c) => {
    if (!q) return true;
    return (
      (c.certificateNumber || '').toLowerCase().includes(q) ||
      (c.studentRef?.fullName || c.studentRef?.name || '').toLowerCase().includes(q) ||
      (c.courseRef?.title || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Certificate Management</h1>
          <p className="text-slate-500 text-sm mt-1">Audit, verify, and revoke platform certificates.</p>
        </div>
        <div className="w-full sm:w-72 relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search certificates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/30 bg-white text-sm"
          />
        </div>
      </div>

      {feedback.text && (
        <div
          className={`mb-5 px-4 py-3 rounded-xl text-sm font-medium border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-slate-500 text-sm">Loading certificate registry...</div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="p-4">Cert Number</th>
                <th className="p-4">Student</th>
                <th className="p-4">Course</th>
                <th className="p-4">Issue Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {filteredCerts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-12 text-center text-slate-500">
                    <FiAward className="mx-auto text-4xl text-slate-300 mb-3" />
                    <p className="font-semibold text-slate-700">No certificates found.</p>
                  </td>
                </tr>
              ) : (
                filteredCerts.map((cert) => (
                  <tr key={cert._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-900">{cert.certificateNumber}</td>
                    <td className="p-4 text-slate-700 font-medium">{cert.studentRef?.fullName || cert.studentRef?.name || 'Unknown'}</td>
                    <td className="p-4 text-slate-600">{cert.courseRef?.title || '—'}</td>
                    <td className="p-4 text-slate-600">{formatDate(cert.issueDate)}</td>
                    <td className="p-4">
                      {cert.status === 'Valid' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                          <FiCheckCircle /> Valid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
                          <FiAlertTriangle /> {cert.status || 'Revoked'}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex gap-2">
                        {getSafeUrl(cert.certificatePdfUrl) && (
                          <a
                            href={getSafeUrl(cert.certificatePdfUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-200 transition-colors"
                          >
                            View PDF
                          </a>
                        )}
                        {cert.status === 'Valid' && (
                          <button
                            type="button"
                            onClick={() => handleRevoke(cert._id)}
                            className="px-3 py-1.5 bg-rose-50 text-rose-700 rounded-lg text-xs font-bold hover:bg-rose-100 transition-colors"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default CertificateManagement;
