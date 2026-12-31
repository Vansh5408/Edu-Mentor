import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { FiCheckCircle, FiXCircle } from 'react-icons/fi';
import apiClient from '../../services/apiClient';
import Button from '../../components/Button/Button';
import { extractApiError } from '../../utils/roleUtils';

const EmailVerification = () => {
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');
  const location = useLocation();

  useEffect(() => {
    let active = true;
    const verifyEmail = async () => {
      const queryParams = new URLSearchParams(location.search);
      const token = queryParams.get('token');

      if (!token) {
        if (active) {
          setStatus('error');
          setMessage('Invalid or missing verification token.');
        }
        return;
      }

      try {
        await apiClient.get('/auth/verify-email', { params: { token } });
        if (active) {
          setStatus('success');
          setMessage('Your email has been verified! You can now sign in to EduMentor.');
        }
      } catch (err) {
        if (active) {
          setStatus('error');
          setMessage(extractApiError(err, 'Verification failed. The link may have expired.'));
        }
      }
    };

    verifyEmail();
    return () => {
      active = false;
    };
  }, [location.search]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="bg-white p-9 rounded-3xl border border-slate-200 shadow-lg max-w-md w-full text-center">
        {status === 'loading' && (
          <div>
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-indigo-200 border-t-indigo-600 mx-auto" />
            <h2 className="mt-5 text-xl font-bold text-slate-900">Verifying your email...</h2>
            <p className="text-sm text-slate-500 mt-1">Please wait a moment.</p>
          </div>
        )}
        {status === 'success' && (
          <div>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
              <FiCheckCircle size={32} />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Email Verified!</h2>
            <p className="text-sm text-slate-600 mb-7">{message}</p>
            <Link to="/login">
              <Button className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold">
                Go to Sign In
              </Button>
            </Link>
          </div>
        )}
        {status === 'error' && (
          <div>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-5">
              <FiXCircle size={32} />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Verification Failed</h2>
            <p className="text-sm text-slate-600 mb-7">{message}</p>
            <Link to="/login">
              <Button variant="secondary" className="w-full py-3 rounded-xl font-bold">
                Back to Sign In
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailVerification;
