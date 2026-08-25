import React, { createContext, useContext, useState } from 'react';
import { certificateApi } from '../services/certificateApi';

const CertificateContext = createContext(null);

export const CertificateProvider = ({ children }) => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchStudentCertificates = async () => {
    setLoading(true);
    try {
      const res = await certificateApi.getStudentCertificates();
      setCertificates(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateCertificate = async (courseId) => {
    try {
      const res = await certificateApi.generateCertificate(courseId);
      setCertificates(prev => [res.data.data, ...prev]);
      return res.data.data;
    } catch (err) {
      throw err;
    }
  };

  return (
    <CertificateContext.Provider value={{
      certificates, loading, fetchStudentCertificates, generateCertificate
    }}>
      {children}
    </CertificateContext.Provider>
  );
};

export const useCertificates = () => useContext(CertificateContext);
