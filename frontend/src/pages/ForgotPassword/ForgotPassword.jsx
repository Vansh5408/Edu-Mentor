import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import authService from '../../services/authService';
import { Link } from 'react-router-dom';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';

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
      await authService.forgotPassword(data.email, role);
      setSuccess(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center py-12">
        <h2 className="text-2xl font-bold text-green-600">Email Sent</h2>
        <p className="mt-2 text-gray-600">If the email exists, a password reset link has been sent.</p>
        <Link to="/login" className="mt-4 text-blue-600 hover:underline">Back to Login</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Reset Password</h2>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            
            <div className="flex justify-center space-x-4 mb-6">
              {['Student', 'Teacher', 'Admin'].map(r => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRole(r)}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${role === r ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  {r}
                </button>
              ))}
            </div>

            <Input 
              label="Email address" 
              type="email" 
              {...register('email', { required: 'Email is required' })} 
              error={errors.email} 
            />
            {errorMsg && <div className="text-red-500 text-sm text-center">{errorMsg}</div>}
            <Button type="submit" className="w-full" isLoading={isLoading}>Send Reset Link</Button>
          </form>
          <div className="mt-6 text-center text-sm">
            <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">Back to Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
