import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { FiEye, FiEyeOff, FiCheckCircle, FiShield, FiZap, FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import authService from '../../services/authService';
import { extractApiError, getDashboardPathForRole, normalizeRole } from '../../utils/roleUtils';

const ROLE_OPTIONS = [
  { label: 'Student', value: 'Student', desc: 'Courses & mock tests' },
  { label: 'Teacher', value: 'Teacher', desc: 'Question bank & quizzes' },
  { label: 'Admin', value: 'Admin', desc: 'Platform & analytics' },
];

const REMEMBERED_EMAIL_KEY = 'edumentor_remembered_email';
const REMEMBERED_ROLE_KEY = 'edumentor_remembered_role';
const ALLOWED_ROLES = new Set(['Student', 'Teacher', 'Admin']);

const readStorage = (key) => {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
};

const writeStorage = (key, value) => {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Ignore storage quota/privacy-mode errors
  }
};

const Login = () => {
  const initialRememberedEmail = readStorage(REMEMBERED_EMAIL_KEY);
  const initialRememberedRole = readStorage(REMEMBERED_ROLE_KEY);
  const { register, handleSubmit, getValues, formState: { errors } } = useForm({
    defaultValues: { email: initialRememberedEmail },
  });
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [errorMsg, setErrorMsg] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendMsg, setResendMsg] = useState('');
  const [resending, setResending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(Boolean(initialRememberedEmail));
  const [role, setRole] = useState(ALLOWED_ROLES.has(initialRememberedRole) ? initialRememberedRole : 'Student');

  const onSubmit = async (data) => {
    setIsLoading(true);
    setErrorMsg('');
    setNeedsVerification(false);
    setResendMsg('');
    const trimmedEmail = data.email.trim();
    try {
      const res = await login(trimmedEmail, data.password, role);
      const actualRole = res?.data?.user?.role || res?.user?.role || role;
      if (rememberMe) {
        writeStorage(REMEMBERED_EMAIL_KEY, trimmedEmail);
        writeStorage(REMEMBERED_ROLE_KEY, ALLOWED_ROLES.has(role) ? role : 'Student');
      } else {
        writeStorage(REMEMBERED_EMAIL_KEY, '');
        writeStorage(REMEMBERED_ROLE_KEY, '');
      }
      const fromPath = location.state?.from?.pathname;
      const normalized = normalizeRole(actualRole);

      if (fromPath && fromPath !== '/login' && fromPath !== '/unauthorized') {
        const matchesRolePrefix =
          (normalized === 'student' && fromPath.startsWith('/student')) ||
          (normalized === 'teacher' && fromPath.startsWith('/teacher')) ||
          (normalized === 'admin' && fromPath.startsWith('/admin'));
        if (matchesRolePrefix) {
          navigate(fromPath, { replace: true });
          return;
        }
      }

      navigate(getDashboardPathForRole(actualRole), { replace: true });
    } catch (err) {
      const msg = extractApiError(err, 'Invalid credentials. Please check your email, password, and role.');
      setErrorMsg(msg);
      setNeedsVerification(err?.response?.status === 403 && /verify your email/i.test(msg));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    const email = (getValues('email') || '').trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setErrorMsg('Enter a valid email address above to resend verification.');
      return;
    }
    setResending(true);
    setResendMsg('');
    try {
      const res = await authService.resendVerification(email, role);
      setResendMsg(res?.message || 'Verification email sent! Please check your inbox.');
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Could not resend verification email.'));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-indigo-700 via-violet-700 to-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-indigo-400/20 rounded-full blur-3xl" />

        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-3 mb-12">
            <div className="w-11 h-11 bg-white/15 backdrop-blur-sm border border-white/25 rounded-xl flex items-center justify-center font-extrabold text-xl">
              E
            </div>
            <div>
              <span className="text-2xl font-extrabold tracking-tight block leading-none">EduMentor</span>
              <span className="text-[11px] text-indigo-200 uppercase tracking-widest font-semibold">CBSE &bull; ICSE</span>
            </div>
          </Link>

          <h1 className="text-4xl font-extrabold tracking-tight leading-tight mb-5">
            Welcome back to smarter exam prep.
          </h1>
          <p className="text-indigo-100 text-base leading-relaxed mb-10 max-w-md">
            Pick up right where you left off — practice chapter-wise randomized tests, track accuracy trends, and review detailed solutions.
          </p>

          <ul className="space-y-4 text-sm text-indigo-100">
            <li className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-emerald-300"><FiZap /></span>
              <span>Dynamic CBSE &amp; ICSE test engine with live timer</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-amber-300"><FiCheckCircle /></span>
              <span>Zero answer leakage during tests + full post-submit review</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-sky-300"><FiShield /></span>
              <span>Role-protected Student, Teacher &amp; Admin portals</span>
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-indigo-200/80">
          Classes 6–12 &bull; Structured Learning &amp; Mock Assessments
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-8 lg:px-16 py-10">
        <div className="w-full max-w-md mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-6 transition-colors"
          >
            <FiArrowLeft size={15} /> Back to Home
          </Link>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 p-7 sm:p-9">
            <div className="mb-7">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Sign in to EduMentor
              </h2>
              <p className="text-sm text-slate-500 mt-1.5">
                Choose your workspace role and enter your credentials.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Sign in as
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.value}
                      onClick={() => {
                        setRole(opt.value);
                        setErrorMsg('');
                      }}
                      className={`px-3 py-2.5 rounded-xl border text-center transition-all ${
                        role === opt.value
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <span className="block text-sm font-bold">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <Input
                label="Email address"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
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
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register('password', { required: 'Password is required' })}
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

              <div className="flex items-center justify-between text-sm">
                <label htmlFor="remember-me" className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                  />
                  <span>Remember email</span>
                </label>

                <Link to="/forgot-password" className="font-semibold text-indigo-600 hover:text-indigo-700">
                  Forgot password?
                </Link>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700 space-y-2"
                >
                  <p>{errorMsg}</p>
                  {needsVerification && (
                    <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-red-200/70">
                      <button
                        type="button"
                        disabled={resending}
                        onClick={handleResendVerification}
                        className="font-bold text-indigo-700 hover:underline disabled:opacity-50"
                      >
                        {resending ? 'Sending...' : 'Resend verification email'}
                      </button>
                      <Link to="/verify-email" className="font-semibold text-red-700 hover:underline">
                        Enter OTP code
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {resendMsg && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-700">
                  {resendMsg}
                </div>
              )}

              <Button
                type="submit"
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md shadow-indigo-500/20"
                isLoading={isLoading}
              >
                Sign in as {role}
              </Button>
            </form>

            <div className="mt-7 pt-6 border-t border-slate-100 text-center space-y-2 text-sm text-slate-600">
              <p>
                New student?{' '}
                <Link to="/register/student" className="font-bold text-indigo-600 hover:text-indigo-700">
                  Create free account
                </Link>
              </p>
              <p className="text-xs text-slate-500">
                Teaching on EduMentor?{' '}
                <Link to="/register/teacher" className="font-semibold text-slate-700 hover:text-indigo-600">
                  Register as a Teacher
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
