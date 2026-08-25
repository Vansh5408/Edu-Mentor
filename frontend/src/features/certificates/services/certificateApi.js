import apiClient from '../../../services/apiClient';

export const certificateApi = {
  
  verifyCertificate: (token) => apiClient.get(`/certificates/verify/${token}`),
  
  
  generateCertificate: (courseId) => apiClient.post(`/certificates/generate/${courseId}`),
  getStudentCertificates: () => apiClient.get('/certificates'),
  getCertificateDetails: (id) => apiClient.get(`/certificates/${id}`),
  
  
  getAllCertificatesAdmin: () => apiClient.get('/certificates/admin/all'),
  revokeCertificate: (id) => apiClient.put(`/certificates/${id}/revoke`)
};
