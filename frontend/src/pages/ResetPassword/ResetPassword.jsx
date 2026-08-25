import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import authService from '../../services/authService';
import { useLocation, Link } from 'react-router-dom';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';

const ResetPassword = () => {
  const { register, handleSubmit, formState: { errors }, watch } = useForm();
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const location = useLocation();

  const newPassword = watch("newPassword");

  const onSubmit = async (data) => {
    setIsLoading(true);
    setErrorMsg('');
    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get('token');

    if (!token) {
      setErrorMsg('Invalid or missing reset token.');
      setIsLoading(false);
      return;
    }

    try {
      await authService.resetPassword(token, data.newPassword);
      setSuccess(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center py-12">
        <h2 className="text-2xl font-bold text-green-600">Password Reset Successful!</h2>
        <p className="mt-2 text-gray-600">You can now log in with your new password.</p>
        <Link to="/login" className="mt-4 text-blue-600 hover:underline">Go to Login</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Create New Password</h2>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            
            <Input 
              label="New Password" 
              type="password" 
              {...register('newPassword', { 
                required: 'Password is required',
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                  message: 'Must contain 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character'
                }
              })} 
              error={errors.newPassword} 
            />

            <Input 
              label="Confirm New Password" 
              type="password" 
              {...register('confirmPassword', { 
                required: 'Confirm Password is required',
                validate: value => value === newPassword || 'Passwords do not match'
              })} 
              error={errors.confirmPassword} 
            />

            {errorMsg && <div className="text-red-500 text-sm text-center">{errorMsg}</div>}
            
            <Button type="submit" className="w-full" isLoading={isLoading}>Reset Password</Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
