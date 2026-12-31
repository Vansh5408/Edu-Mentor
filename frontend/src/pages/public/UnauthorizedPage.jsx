import React from 'react';
import { Link } from 'react-router-dom';
import { FiLock } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { getDashboardPathForRole } from '../../utils/roleUtils';

const UnauthorizedPage = () => {
  const { user } = useAuth();
  const dashboardPath = user ? getDashboardPathForRole(user.role) : null;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-8 sm:p-10 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-5">
          <FiLock size={30} />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-2">403 Forbidden</p>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-3">Access Restricted</h1>
        <p className="text-slate-600 text-sm leading-relaxed mb-8">
          Your current account does not have permission to view this page. Switch accounts or return to your dashboard.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {dashboardPath ? (
            <Link
              to={dashboardPath}
              className="inline-flex justify-center rounded-xl text-sm font-semibold py-3 px-5 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex justify-center rounded-xl text-sm font-semibold py-3 px-5 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
            >
              Go to Login
            </Link>
          )}
          <Link
            to="/"
            className="inline-flex justify-center rounded-xl text-sm font-semibold py-3 px-5 bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
