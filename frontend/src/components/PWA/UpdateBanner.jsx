import React from 'react';

import { FiRefreshCw, FiX } from 'react-icons/fi';

const UpdateBanner = () => {
  
  
  
  
  
  
  
  
  
  
  
  

  
  const needRefresh = false;
  const setNeedRefresh = () => {};
  const updateServiceWorker = () => { window.location.reload(); };

  if (!needRefresh) return null;

  return (
    <div className="fixed top-0 left-0 w-full z-[100] bg-blue-600 text-white px-4 py-3 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FiRefreshCw className="animate-spin-slow" />
          <p className="text-sm font-medium">A new version of EduMentor is available!</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => updateServiceWorker(true)}
            className="text-sm font-semibold bg-white text-blue-600 px-3 py-1.5 rounded-md hover:bg-blue-50 transition-colors"
          >
            Update Now
          </button>
          <button 
            onClick={() => setNeedRefresh(false)}
            className="text-white/80 hover:text-white"
          >
            <FiX className="text-xl" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpdateBanner;
