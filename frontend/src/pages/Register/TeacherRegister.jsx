import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import authService from '../../services/authService';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';

const TeacherRegister = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const onSubmit = async (data) => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      await authService.registerTeacher(data);
      setSuccess(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center py-12">
        <h2 className="text-2xl font-bold text-green-600">Registration Successful!</h2>
        <p className="mt-2 text-gray-600">Please check your email to verify your account.</p>
        <Link to="/login" className="mt-4 text-blue-600 hover:underline">Go to Login</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Apply to become a Teacher</h2>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <Input 
              label="Full Name" 
              {...register('fullName', { required: 'Name is required' })} 
              error={errors.fullName} 
            />
            <Input 
              label="Email address" 
              type="email" 
              {...register('email', { required: 'Email is required' })} 
              error={errors.email} 
            />
            <Input 
              label="Years of Experience" 
              type="number" 
              {...register('experienceYears', { required: 'Experience is required', min: 0 })} 
              error={errors.experienceYears} 
            />
            <Input 
              label="Highest Qualification" 
              {...register('qualification', { required: 'Qualification is required' })} 
              error={errors.qualification} 
            />
            <Input 
              label="Password" 
              type="password" 
              {...register('password', { 
                required: 'Password is required',
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                  message: 'Must contain 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character'
                }
              })} 
              error={errors.password} 
            />
            {errorMsg && <div className="text-red-500 text-sm text-center">{errorMsg}</div>}
            <Button type="submit" className="w-full" isLoading={isLoading}>Submit Application</Button>
          </form>
          <div className="mt-6 text-center text-sm">
            <Link to="/login" className="font-medium text-blue-600 hover:text-blue-500">Already have an account? Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherRegister;
