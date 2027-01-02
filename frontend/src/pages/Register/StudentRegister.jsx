import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCheckCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import authService from '../../services/authService';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import { extractApiError } from '../../utils/roleUtils';

const StudentRegister = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [verifyStatus, setVerifyStatus] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [resending, setResending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data) => {
    setIsLoading(true);
    setErrorMsg('');
    const email = data.email.trim().toLowerCase();
    try {
      const payload = Object.fromEntries(
        Object.entries({
          fullName: data.fullName.trim(),
          email,
          password: data.password,
        }).filter(([, value]) => value !== '' && value !== undefined && value !== null)
      );
      await authService.registerStudent(payload);
      setRegisteredEmail(email);
      setSuccess(true);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Registration failed. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const code = otp.trim();
    if (!/^\d{6}$/.test(code)) {
      setVerifyError('Please enter the 6-digit verification code from your email.');
      return;
    }
    setVerifying(true);
    setVerifyError('');
    setVerifyStatus('');
    try {
      const res = await authService.verifyEmailOtp(registeredEmail, code, 'Student');
      setVerified(true);
      setVerifyStatus(res?.message || 'Email verified successfully. You can now sign in.');
    } catch (err) {
      setVerifyError(extractApiError(err, 'Verification failed. Please check the code or request a new one.'));
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setVerifyError('');
    setVerifyStatus('');
    try {
      const res = await authService.resendVerification(registeredEmail, 'Student');
      setVerifyStatus(res?.message || 'Verification email sent! Please check your inbox.');
    } catch (err) {
      setVerifyError(extractApiError(err, 'Could not resend verification email.'));
    } finally {
      setResending(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-9 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
            <FiCheckCircle size={32} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
            {verified ? 'Email Verified!' : 'Verify Your Email'}
          </h2>
          <p className="text-sm text-slate-600 mb-5 leading-relaxed">
            {verified
              ? verifyStatus || 'Your student email is verified. You can now sign in to start practicing.'
              : `We sent a verification link and 6-digit code to ${registeredEmail}. Verify your email to activate your login.`}
          </p>

          {!verified && (
            <form onSubmit={handleVerifyOtp} className="space-y-3 mb-5 text-left" noValidate>
              <Input
                label="6-Digit Verification Code (OTP)"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
              {verifyError && (
                <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700">
                  {verifyError}
                </div>
              )}
              {verifyStatus && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-700">
                  {verifyStatus}
                </div>
              )}
              <Button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold"
                isLoading={verifying}
              >
                Verify Email Code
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
          )}

          <Link
            to="/login"
            className="inline-flex w-full justify-center py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-colors"
          >
            Continue to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 grid grid-cols-1 lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-indigo-700 via-blue-700 to-slate-900 text-white p-12 flex-col justify-between">
        <div>
          <Link to="/" className="inline-flex items-center gap-3 mb-12">
            <div className="w-11 h-11 bg-white/15 border border-white/25 rounded-xl flex items-center justify-center font-extrabold text-xl">
              E
            </div>
            <span className="text-2xl font-extrabold tracking-tight">EduMentor</span>
          </Link>
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight mb-5">
            Start mastering CBSE &amp; ICSE today.
          </h1>
          <p className="text-indigo-100 text-base leading-relaxed max-w-md">
            Free access to chapter-wise courses, randomized mock tests, live timers, and detailed performance breakdowns for Classes 6–12.
          </p>
        </div>
        <div className="rounded-2xl bg-white/10 border border-white/15 p-5 text-sm text-indigo-100">
          &ldquo;Practicing chapter tests with instant explanations boosted my Science score from 74% to 93%.&rdquo;
          <p className="mt-2 font-bold text-white">&mdash; Aarav, Class 10 CBSE</p>
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-8 lg:px-16 py-10">
        <div className="w-full max-w-md mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-6"
          >
            <FiArrowLeft size={15} /> Back to Home
          </Link>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 p-7 sm:p-9">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5">
              Create Student Account
            </h2>
            <p className="text-sm text-slate-500 mb-7">
              Join thousands of Classes 6–12 learners preparing smarter.
            </p>

            <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
              <Input
                label="Full Name"
                placeholder="Aarav Sharma"
                autoComplete="name"
                {...register('fullName', {
                  required: 'Full name is required',
                  minLength: { value: 2, message: 'Enter at least 2 characters' },
                })}
                error={errors.fullName}
              />

              <Input
                label="Email address"
                type="email"
                placeholder="student@example.com"
                autoComplete="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
                })}
                error={errors.email}
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min 8 chars, A-z, 0-9 & special char"
                  {...register('password', {
                    required: 'Password is required',
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,128}$/,
                      message: 'Must be 8–128 chars with 1 uppercase, 1 lowercase, 1 number & 1 special character',
                    },
                  })}
                  error={errors.password}
                  className="pr-11"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-700 p-1"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>

              {errorMsg && (
                <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700">
                  {errorMsg}
                </div>
              )}

              <Button
                type="submit"
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold shadow-md shadow-indigo-500/20"
                isLoading={isLoading}
              >
                Create Free Account
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-2 text-sm text-slate-600">
              <p>
                Already have an account?{' '}
                <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-700">
                  Sign in
                </Link>
              </p>
              <p className="text-xs text-slate-500">
                Are you an educator?{' '}
                <Link to="/register/teacher" className="font-semibold text-slate-700 hover:text-indigo-600">
                  Apply as a Teacher
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentRegister;
