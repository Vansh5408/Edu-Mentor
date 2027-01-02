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
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data) => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const payload = Object.fromEntries(
        Object.entries({
          fullName: data.fullName.trim(),
          email: data.email.trim(),
          password: data.password,
        }).filter(([, value]) => value !== '' && value !== undefined && value !== null)
      );
      await authService.registerStudent(payload);
      setSuccess(true);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Registration failed. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-9 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
            <FiCheckCircle size={32} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Account Created!</h2>
          <p className="text-sm text-slate-600 mb-7 leading-relaxed">
            Your student account is ready. Please check your email for verification if required, then sign in to start practicing.
          </p>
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
