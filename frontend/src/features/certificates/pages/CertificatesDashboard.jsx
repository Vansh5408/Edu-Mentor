import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiDownload, FiShare2, FiAward, FiCheckCircle } from 'react-icons/fi';
import { useCertificates } from '../contexts/CertificateContext';

const CertificatesDashboard = () => {
  const { certificates, fetchStudentCertificates, loading } = useCertificates();

  useEffect(() => {
    fetchStudentCertificates();
  }, [fetchStudentCertificates]);

  const handleShare = async (cert) => {
    const url = `${window.location.origin}/verify/${cert.verificationToken}`;
    if (navigator.share) {
      navigator.share({
        title: 'My Course Certificate',
        text: `I just earned a certificate in ${cert.courseRef?.title || 'a course'}!`,
        url,
      }).catch(console.error);
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      alert('Verification link copied to clipboard!');
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-6xl mx-auto">
      <div className="mb-8 flex flex-wrap justify-between items-end gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">My Certificates</h1>
          <p className="text-slate-500 text-sm mt-1">View, download, and share your verified achievements.</p>
        </div>
        <Link
          to="/student/courses"
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-colors"
        >
          Explore Courses
        </Link>
      </div>

      {loading ? (
        <div className="text-center p-10 text-slate-500 text-sm">Loading your achievements...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certificates.length === 0 ? (
            <div className="col-span-full text-center bg-white p-12 rounded-2xl border border-slate-200">
              <FiAward className="mx-auto text-5xl text-slate-300 mb-3" />
              <h2 className="text-lg font-bold text-slate-900">No certificates yet</h2>
              <p className="text-sm text-slate-500 mt-1">Complete a course and pass its assessments to earn your certificate.</p>
            </div>
          ) : (
            certificates.map((cert) => (
              <div key={cert._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <div className="h-40 bg-gradient-to-br from-slate-900 to-indigo-900 flex items-center justify-center p-6 relative">
                  <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white flex items-center gap-1">
                    <FiCheckCircle /> Verified
                  </div>
                  <div className="text-center">
                    <h3 className="text-xl font-bold text-white mb-1">{cert.courseRef?.title || 'Course Certificate'}</h3>
                    <p className="text-indigo-200 text-xs">
                      Issued: {cert.issueDate ? new Date(cert.issueDate).toLocaleDateString() : '—'}
                    </p>
                  </div>
                </div>
                <div className="p-6 bg-white flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Certificate ID</p>
                    <p className="font-mono text-slate-900 font-bold mb-4 text-sm">{cert.certificateNumber}</p>
                  </div>

                  <div className="flex gap-3">
                    {cert.certificatePdfUrl && (
                      <a
                        href={cert.certificatePdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 bg-indigo-50 text-indigo-700 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-colors"
                      >
                        <FiDownload /> Download PDF
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleShare(cert)}
                      className="flex-1 flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors"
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
