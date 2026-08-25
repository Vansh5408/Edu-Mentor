import React from 'react';
import { useAuth } from '../../../contexts/AuthContext';

const DashboardHeader = ({ title, subtitle }) => {
  const { user } = useAuth();
  
  return (
    <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
          {title || `Welcome back, ${user?.fullName?.split(' ')[0] || 'Student'}! 👋`}
        </h1>
        <p className="text-gray-500">
          {subtitle || "Here's what's happening with your learning journey today."}
        </p>
      </div>
    </div>
  );
};

export default DashboardHeader;
