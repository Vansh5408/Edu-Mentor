import React from 'react';

const ProgressCard = ({ subject, percentage, color = 'bg-blue-600', bg = 'bg-blue-50' }) => {
  const safePercentage = Math.min(100, Math.max(0, Number(percentage) || 0));
  return (
    <div className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
      <div className={`w-12 h-12 rounded-full ${bg} flex items-center justify-center font-bold text-gray-700 text-sm`}>
        {safePercentage}%
      </div>
      <div className="flex-1">
        <h4 className="font-semibold text-gray-900 mb-2">{subject}</h4>
        <div className="w-full bg-gray-200 rounded-full h-1.5">
          <div className={`${color} h-1.5 rounded-full`} style={{ width: `${safePercentage}%` }}></div>
        </div>
      </div>
    </div>
  );
};

export default ProgressCard;
