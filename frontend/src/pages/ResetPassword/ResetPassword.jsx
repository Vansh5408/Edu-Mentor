import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, Link } from 'react-router-dom';
import { FiCheckCircle, FiEye, FiEyeOff, FiKey } from 'react-icons/fi';
import authService from '../../services/authService';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import { extractApiError } from '../../utils/roleUtils';

const ResetPassword = () => {
  const { register, handleSubmit, formState: { errors }, watch } = useForm();
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const location = useLocation();

  const newPassword = watch('newPassword');

  const onSubmit = async (data) => {
    setIsLoading(true);
    setErrorMsg('');
    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get('token')?.trim();

    if (!token) {
      setErrorMsg('Invalid or missing reset token.');
      setIsLoading(false);
      return;
    }

    try {
      await authService.resetPassword(token, data.newPassword);
      setSuccess(true);
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Failed to reset password. The link may have expired.'));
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
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Password Updated!</h2>
          <p className="text-sm text-slate-600 mb-7">
            You can now sign in using your new password.
          </p>
          <Link
            to="/login"
            className="inline-flex w-full justify-center py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto bg-white py-8 px-6 sm:px-9 shadow-xl shadow-slate-200/50 border border-slate-200 rounded-3xl">
        <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
          <FiKey size={22} />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900 mb-1.5">Create New Password</h2>
        <p className="text-sm text-slate-500 mb-6">
          Choose a strong password to protect your EduMentor account.
        </p>

        <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="relative">
            <Input
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              {...register('newPassword', {
                required: 'Password is required',
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,128}$/,
                  message: 'Must be 8–128 chars with 1 uppercase, 1 lowercase, 1 number & 1 special character',
                },
              })}
              error={errors.newPassword}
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

          <Input
            label="Confirm New Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (value) => value === newPassword || 'Passwords do not match',
            })}
            error={errors.confirmPassword}
          />

          {errorMsg && (
            <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          <Button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold"
            isLoading={isLoading}
          >
            Reset Password
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
