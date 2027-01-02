import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCheckCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import authService from '../../services/authService';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import { extractApiError } from '../../utils/roleUtils';

const TeacherRegister = () => {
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
      const exp = Number(data.experienceYears);
      const payload = Object.fromEntries(
        Object.entries({
          fullName: data.fullName.trim(),
          email,
          password: data.password,
          qualification: data.qualification.trim(),
          experienceYears: Number.isFinite(exp) ? exp : 0,
        }).filter(([, value]) => value !== '' && value !== undefined && value !== null)
      );
      await authService.registerTeacher(payload);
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
      const res = await authService.verifyEmailOtp(registeredEmail, code, 'Teacher');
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
      const res = await authService.resendVerification(registeredEmail, 'Teacher');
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
              ? verifyStatus || 'Your teacher account is verified. Sign in as a Teacher to build courses and manage quizzes.'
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
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 grid grid-cols-1 lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-violet-700 via-indigo-700 to-slate-900 text-white p-12 flex-col justify-between">
        <div>
          <Link to="/" className="inline-flex items-center gap-3 mb-12">
            <div className="w-11 h-11 bg-white/15 border border-white/25 rounded-xl flex items-center justify-center font-extrabold text-xl">
              E
            </div>
            <span className="text-2xl font-extrabold tracking-tight">EduMentor</span>
          </Link>
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight mb-5">
            Teach smarter, reach every learner.
          </h1>
          <p className="text-indigo-100 text-base leading-relaxed max-w-md">
            Create structured CBSE &amp; ICSE courses, author rich MCQ question banks with explanations, and inspect cohort accuracy in real time.
          </p>
        </div>
        <p className="text-xs text-indigo-200/80">
          Educator Workspace &bull; Courses, Quizzes &amp; Cohort Insights
        </p>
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
              Become a Teacher
            </h2>
            <p className="text-sm text-slate-500 mb-7">
              Set up your educator profile to start publishing content.
            </p>

            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
              <Input
                label="Full Name"
                placeholder="Dr. Priya Mehta"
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
                placeholder="educator@example.com"
                autoComplete="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
                })}
                error={errors.email}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Experience (Years)"
                  type="number"
                  min={0}
                  placeholder="5"
                  {...register('experienceYears', {
                    required: 'Experience is required',
                    min: { value: 0, message: 'Cannot be negative' },
                    max: { value: 80, message: 'Enter a valid number of years (0–80)' },
                    validate: (v) => Number.isFinite(Number(v)) || 'Enter a valid number',
                  })}
                  error={errors.experienceYears}
                />
                <Input
                  label="Qualification"
                  placeholder="M.Sc, B.Ed"
                  {...register('qualification', { required: 'Qualification is required' })}
                  error={errors.qualification}
                />
              </div>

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
                Submit Application
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-2 text-sm text-slate-600">
              <p>
                Already registered?{' '}
                <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-700">
                  Sign in
                </Link>
              </p>
              <p className="text-xs text-slate-500">
                Looking to learn instead?{' '}
                <Link to="/register/student" className="font-semibold text-slate-700 hover:text-indigo-600">
                  Student Registration
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherRegister;
