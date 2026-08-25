import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('Student');

  const onSubmit = async (data) => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      await login(data.email, data.password, role);
      if (role === 'Student') navigate('/student/dashboard');
      else if (role === 'Teacher') navigate('/teacher/dashboard');
      else navigate('/admin/dashboard');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Sign in to EduMentor</h2>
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
            
            <div className="relative">
              <Input 
                label="Password" 
                type={showPassword ? "text" : "password"} 
                {...register('password', { required: 'Password is required' })} 
                error={errors.password} 
              />
              <button 
                type="button"
                className="absolute right-3 top-9 text-gray-500"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900"> Remember me </label>
              </div>

              <div className="text-sm">
                <Link to="/forgot-password" className="font-medium text-blue-600 hover:text-blue-500"> Forgot your password? </Link>
              </div>
            </div>

            {errorMsg && <div className="text-red-500 text-sm text-center">{errorMsg}</div>}

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Sign in as {role}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Don't have an account? <Link to="/register/student" className="font-medium text-blue-600 hover:text-blue-500">Register</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
