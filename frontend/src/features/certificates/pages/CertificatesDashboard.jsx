import React, { useEffect, useState } from 'react';
import { useCertificates } from '../contexts/CertificateContext';
import { FiDownload, FiShare2, FiAward, FiCheckCircle } from 'react-icons/fi';

const CertificatesDashboard = () => {
  const { certificates, fetchStudentCertificates, loading, generateCertificate } = useCertificates();
  
  
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    fetchStudentCertificates();
  }, []);

  const handleShare = async (cert) => {
    const url = `${window.location.origin}/verify/${cert.verificationToken}`;
    if (navigator.share) {
      navigator.share({
        title: 'My Course Certificate',
        text: `I just earned a certificate in ${cert.courseRef?.title}!`,
        url: url
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(url);
      alert('Verification link copied to clipboard!');
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Certificates</h1>
          <p className="text-gray-500 mt-1">View, download, and share your achievements.</p>
        </div>
        {}
        <button 
          onClick={async () => {
            try { setClaiming(true); await generateCertificate('6699e1234567890abcdef123'); alert('Generated!'); }
            catch(e) { alert('Already generated or error'); }
            finally { setClaiming(false); }
          }}
          disabled={claiming}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 disabled:bg-gray-400"
        >
          {claiming ? 'Generating...' : 'Claim Pending Certificate (Demo)'}
        </button>
      </div>

      {loading ? (
        <div className="text-center p-8 text-gray-500">Loading your achievements...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.length === 0 ? (
            <div className="col-span-full text-center bg-white p-8 rounded-2xl border border-gray-200">
              <FiAward className="mx-auto text-6xl text-gray-300 mb-4" />
              <h2 className="text-xl font-bold text-gray-900">No certificates yet</h2>
              <p className="text-gray-500">Complete a course to earn your first certificate.</p>
            </div>
          ) : (
            certificates.map(cert => (
              <div key={cert._id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                <div className="h-40 bg-gradient-to-br from-slate-900 to-blue-900 flex items-center justify-center p-6 relative">
                  <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white flex items-center gap-1">
                    <FiCheckCircle /> Verified
                  </div>
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-white mb-2 font-serif">{cert.courseRef?.title || 'Course Certificate'}</h3>
                    <p className="text-blue-200 text-sm">Issued: {new Date(cert.issueDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="p-6 bg-white flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Certificate ID</p>
                    <p className="font-mono text-gray-900 font-bold mb-4">{cert.certificateNumber}</p>
                  </div>
                  
                  <div className="flex gap-3">
                    <a 
                      href={cert.certificatePdfUrl} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-700 py-2.5 rounded-xl font-bold hover:bg-blue-100 transition-colors"
                    >
                      <FiDownload /> Download PDF
                    </a>
                    <button 
                      onClick={() => handleShare(cert)}
                      className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-gray-200 text-gray-700 py-2.5 rounded-xl font-bold hover:bg-gray-50 transition-colors"
                    >
                      <FiShare2 /> Share
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default CertificatesDashboard;
