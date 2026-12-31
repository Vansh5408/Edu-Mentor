import React, { createContext, useContext, useState, useCallback } from 'react';
import { certificateApi } from '../services/certificateApi';

const CertificateContext = createContext(null);

export const CertificateProvider = ({ children }) => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchStudentCertificates = useCallback(async () => {
    setLoading(true);
    try {
      const res = await certificateApi.getStudentCertificates();
      setCertificates(Array.isArray(res?.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const generateCertificate = useCallback(async (courseId) => {
    const res = await certificateApi.generateCertificate(courseId);
    const cert = res?.data?.data;
    if (cert) {
      setCertificates(prev => [cert, ...prev]);
    }
    return cert;
  }, []);

  return (
    <CertificateContext.Provider value={{
      certificates, loading, fetchStudentCertificates, generateCertificate
    }}>
      {children}
    </CertificateContext.Provider>
  );
};

export const useCertificates = () => useContext(CertificateContext);
