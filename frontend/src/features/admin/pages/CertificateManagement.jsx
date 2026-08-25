import React, { useEffect, useState } from 'react';
import { certificateApi } from '../../certificates/services/certificateApi';
import { FiSearch, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';

const CertificateManagement = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchCerts = async () => {
    try {
      const res = await certificateApi.getAllCertificatesAdmin();
      setCertificates(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCerts();
  }, []);

  const handleRevoke = async (id) => {
    if (!window.confirm('Are you sure you want to revoke this certificate? This action cannot be fully undone.')) return;
    try {
      await certificateApi.revokeCertificate(id);
      alert('Certificate Revoked.');
      fetchCerts();
    } catch (err) {
      alert('Failed to revoke');
    }
  };

  const filteredCerts = certificates.filter(c => 
    c.certificateNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.studentRef?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.courseRef?.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Certificate Management</h1>
          <p className="text-gray-500 mt-1">Audit, verify, and revoke platform certificates.</p>
        </div>
        <div className="w-72 relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search certificates..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white transition-all"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading certificate registry...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                <th className="p-4">Cert Number</th>
                <th className="p-4">Student</th>
                <th className="p-4">Course</th>
                <th className="p-4">Issue Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredCerts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">No certificates found.</td>
                </tr>
              ) : (
                filteredCerts.map(cert => (
                  <tr key={cert._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-mono font-bold text-gray-900">{cert.certificateNumber}</td>
                    <td className="p-4 text-gray-700 font-medium">{cert.studentRef?.name || 'Unknown'}</td>
                    <td className="p-4 text-gray-600">{cert.courseRef?.title}</td>
                    <td className="p-4 text-gray-600">{new Date(cert.issueDate).toLocaleDateString()}</td>
                    <td className="p-4">
                      {cert.status === 'Valid' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-green-100 text-green-700">
                          <FiCheckCircle /> Valid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-red-100 text-red-700">
                          <FiAlertTriangle /> Revoked
                        </span>
                      )}
                    </td>
                    <td className="p-4 flex justify-end gap-2">
                      <a href={cert.certificatePdfUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg font-bold hover:bg-gray-200 transition-colors">
                        View PDF
                      </a>
                      {cert.status === 'Valid' && (
                        <button onClick={() => handleRevoke(cert._id)} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg font-bold hover:bg-red-100 transition-colors">
                          Revoke
                        </button>
                      )}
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
