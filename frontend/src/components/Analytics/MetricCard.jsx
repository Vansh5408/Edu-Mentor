import React from 'react';

const MetricCard = ({ title, value, icon, trend, trendLabel }) => {
  const trendText = trend != null ? String(trend) : '';
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
        {trendText && (
          <span className={`text-xs font-medium ${trendText.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
            {trendText} {trendLabel && <span className="text-gray-400">({trendLabel})</span>}
          </span>
        )}
      </div>
      <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg flex items-center justify-center text-xl">
        {icon}
      </div>
    </div>
  );
};

export default MetricCard;
