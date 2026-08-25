import React from 'react';
import { Link } from 'react-router-dom';

const UnauthorizedPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="max-w-md text-center">
        <h1 className="text-9xl font-bold text-gray-200">401</h1>
        <h2 className="text-3xl font-semibold text-gray-900 mt-4 mb-2">Unauthorized Access</h2>
        <p className="text-gray-600 mb-8">
          You don't have permission to access this page. Please log in with an account that has the required privileges.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/login"
            className="inline-flex justify-center rounded-lg text-sm font-semibold py-3 px-4 bg-blue-600 text-white hover:bg-blue-500"
          >
            Go to Login
          </Link>
          <Link
            to="/"
            className="inline-flex justify-center rounded-lg text-sm font-semibold py-3 px-4 bg-white text-slate-900 ring-1 ring-slate-900/10 hover:bg-white/90 hover:ring-slate-900/20"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
