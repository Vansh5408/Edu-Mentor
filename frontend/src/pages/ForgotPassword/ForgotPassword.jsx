import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiCheckCircle, FiMail } from 'react-icons/fi';
import authService from '../../services/authService';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import { extractApiError } from '../../utils/roleUtils';

const ForgotPassword = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [role, setRole] = useState('Student');

  const onSubmit = async (data) => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      await authService.forgotPassword(data.email.trim(), role);
      setSuccess(true);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Failed to send reset link. Please try again.'));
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
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Check Your Inbox</h2>
          <p className="text-sm text-slate-600 mb-7">
            If an account exists for that email, a password reset link has been sent.
          </p>
          <Link
            to="/login"
            className="inline-flex w-full justify-center py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-6"
        >
          <FiArrowLeft size={15} /> Back to Sign In
        </Link>

        <div className="bg-white py-8 px-6 sm:px-9 shadow-xl shadow-slate-200/50 border border-slate-200 rounded-3xl">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
            <FiMail size={22} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-1.5">Reset Password</h2>
          <p className="text-sm text-slate-500 mb-6">
            Enter your account email and role to receive a password reset link.
          </p>

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="grid grid-cols-3 gap-2">
              {['Student', 'Teacher', 'Admin'].map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRole(r)}
                  className={`px-3 py-2 rounded-xl border text-sm font-bold transition-colors ${
                    role === r
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
              })}
              error={errors.email}
            />

            {errorMsg && (
              <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
                {errorMsg}
              </div>
            )}

            <Button
              type="submit"
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold"
              isLoading={isLoading}
            >
              Send Reset Link
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
