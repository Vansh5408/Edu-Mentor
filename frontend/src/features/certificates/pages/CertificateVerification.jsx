import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { certificateApi } from '../services/certificateApi';
import { FiCheckCircle, FiXCircle, FiShield, FiDownload } from 'react-icons/fi';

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

const CertificateVerification = () => {
  const { token } = useParams();
  const [inputToken, setInputToken] = useState(token || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const verify = async (verifyToken) => {
    if (!verifyToken) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await certificateApi.verifyCertificate(verifyToken);
      const data = res?.data?.data;
      if (!data || typeof data !== 'object') {
        throw new Error('Certificate verification data was unavailable.');
      }
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid or tampered certificate token.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) verify(token);
  }, [token]);

  const handleSubmit = (e) => {
    e.preventDefault();
    verify(inputToken);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-20 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl shadow-lg shadow-blue-600/30">
            <FiShield />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Credential Verification</h1>
          <p className="text-slate-600 text-lg max-w-xl mx-auto">
            Verify the authenticity of a certificate by entering the Certificate Number or Verification Token below.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-2 rounded-full shadow-sm border border-gray-200 flex mb-12">
          <input 
            type="text" 
            placeholder="Enter Certificate No. or Token..." 
            value={inputToken}
            onChange={e => setInputToken(e.target.value)}
            className="flex-1 px-6 py-4 rounded-l-full outline-none text-lg text-slate-800"
          />
          <button 
            type="submit" 
            className="bg-slate-900 text-white px-8 py-4 rounded-full font-bold hover:bg-slate-800 transition-colors"
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Verify'}
          </button>
        </form>

        {error && (
          <div className="bg-red-50 border-2 border-red-200 p-8 rounded-3xl text-center">
            <FiXCircle className="mx-auto text-5xl text-red-500 mb-4" />
            <h2 className="text-2xl font-bold text-red-900 mb-2">Verification Failed</h2>
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {result && (
          <div className="bg-white border border-gray-200 p-8 rounded-3xl shadow-lg">
            <div className="text-center mb-8 border-b border-gray-100 pb-8">
              {result.status === 'Valid' ? (
                <>
                  <FiCheckCircle className="mx-auto text-6xl text-green-500 mb-4" />
                  <h2 className="text-3xl font-bold text-slate-900">Valid Credential</h2>
                  <p className="text-green-600 font-bold mt-2">This certificate is authentic and active.</p>
                </>
              ) : (
                <>
                  <FiXCircle className="mx-auto text-6xl text-red-500 mb-4" />
                  <h2 className="text-3xl font-bold text-slate-900">Revoked Credential</h2>
                  <p className="text-red-600 font-bold mt-2">This certificate has been revoked by the institution.</p>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-8 px-4">
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Student Name</p>
                <p className="text-lg font-bold text-slate-900">{result.studentName}</p>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Course</p>
                <p className="text-lg font-bold text-slate-900">{result.courseName}</p>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Certificate No.</p>
                <p className="text-lg font-mono font-bold text-slate-900">{result.certificateNumber}</p>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Issue Date</p>
                <p className="text-lg font-bold text-slate-900">{formatDate(result.issueDate)}</p>
              </div>
            </div>

            {result.status === 'Valid' && getSafeUrl(result.pdfUrl) && (
              <div className="flex justify-center mt-8">
                <a 
                  href={getSafeUrl(result.pdfUrl)} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex items-center gap-2 bg-blue-50 text-blue-700 px-6 py-3 rounded-xl font-bold hover:bg-blue-100 transition-colors"
                >
                  <FiDownload /> Download Original Certificate
                </a>
              </div>
            )}
          </div>
        )}
        
        <div className="mt-12 text-center">
          <Link to="/" className="text-blue-600 font-bold hover:underline">Return to EduMentor Home</Link>
        </div>
      </div>
    </div>
  );
};

export default CertificateVerification;
