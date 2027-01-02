import React from 'react';

const XPProgressRing = ({ currentXP, requiredXP, level }) => {
  const safeCurrent = Math.max(0, Number(currentXP) || 0);
  const safeRequired = Number(requiredXP);
  const percentage = Number.isFinite(safeRequired) && safeRequired > 0
    ? Math.min(100, Math.max(0, (safeCurrent / safeRequired) * 100))
    : 0;

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg className="transform -rotate-90 w-40 h-40">
        <circle cx="80" cy="80" r={radius} stroke="currentColor" strokeWidth="12" fill="transparent" className="text-gray-200" />
        <circle 
          cx="80" 
          cy="80" 
          r={radius} 
          stroke="currentColor" 
          strokeWidth="12" 
          fill="transparent" 
          strokeDasharray={circumference} 
          strokeDashoffset={strokeDashoffset} 
          className="text-blue-600 transition-all duration-1000 ease-out" 
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-3xl font-bold text-gray-900">{level ?? 1}</span>
        <span className="text-xs text-gray-500 uppercase tracking-widest font-bold">Level</span>
      </div>
    </div>
  );
};

export default XPProgressRing;
