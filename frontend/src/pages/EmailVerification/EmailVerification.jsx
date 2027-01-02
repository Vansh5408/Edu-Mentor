import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { FiCheckCircle, FiXCircle, FiMail } from 'react-icons/fi';
import authService from '../../services/authService';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import { extractApiError } from '../../utils/roleUtils';

const EmailVerification = () => {
  const location = useLocation();
  const initialToken = new URLSearchParams(location.search).get('token');
  const initialRole = new URLSearchParams(location.search).get('role') || '';

  const [status, setStatus] = useState(initialToken ? 'loading' : 'otp');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [role, setRole] = useState(initialRole || 'Student');
  const [formError, setFormError] = useState('');
  const [formInfo, setFormInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get('token');
    if (!token) {
      setStatus('otp');
      return undefined;
    }

    let active = true;
    setStatus('loading');
    const verifyEmail = async () => {
      try {
        const res = await authService.verifyEmail(token);
        if (active) {
          setStatus('success');
          setMessage(res?.message || 'Your email has been verified! You can now sign in to EduMentor.');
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

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      setFormError('Please enter the 6-digit verification code.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    setFormInfo('');
    try {
      const res = await authService.verifyEmailOtp(cleanEmail, cleanOtp, role || undefined);
      setStatus('success');
      setMessage(res?.message || 'Your email has been verified! You can now sign in to EduMentor.');
    } catch (err) {
      setFormError(extractApiError(err, 'Invalid or expired verification code.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setFormError('Enter your registered email address first to resend verification.');
      return;
    }
    setResending(true);
    setFormError('');
    setFormInfo('');
    try {
      const res = await authService.resendVerification(cleanEmail, role || undefined);
      setFormInfo(res?.message || 'Verification email sent! Please check your inbox.');
    } catch (err) {
      setFormError(extractApiError(err, 'Could not resend verification email.'));
    } finally {
      setResending(false);
    }
  };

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
        {(status === 'error' || status === 'otp') && (
          <div>
            <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-5 ${status === 'error' ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>
              {status === 'error' ? <FiXCircle size={32} /> : <FiMail size={30} />}
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
              {status === 'error' ? 'Verification Failed' : 'Verify Your Email'}
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              {status === 'error'
                ? message
                : 'Enter your email address and the 6-digit code sent to your inbox, or request a new verification email.'}
            </p>

            <form onSubmit={handleOtpSubmit} className="space-y-4 text-left mb-5" noValidate>
              <div>
                <label htmlFor="verify-role" className="block text-sm font-medium text-gray-700 mb-1">
                  Account Type
                </label>
                <select
                  id="verify-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="Student">Student</option>
                  <option value="Teacher">Teacher</option>
                  <option value="Parent">Parent</option>
                </select>
              </div>
              <Input
                label="Email address"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="6-Digit Verification Code (OTP)"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
              {formError && (
                <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
                  {formError}
                </div>
              )}
              {formInfo && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-700">
                  {formInfo}
                </div>
              )}
              <Button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold"
                isLoading={submitting}
              >
                Verify Email
              </Button>
              <button
                type="button"
                disabled={resending}
                onClick={handleResend}
                className="w-full text-xs font-semibold text-indigo-600 hover:text-indigo-700 disabled:opacity-50 py-1"
              >
                {resending ? 'Sending...' : 'Resend verification email'}
              </button>
            </form>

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
