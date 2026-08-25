import React from 'react';

const LoadingState = ({ message = "Loading content..." }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600 mb-4"></div>
      <p className="text-gray-500 font-medium">{message}</p>
    </div>
  );
};

export default LoadingState;
