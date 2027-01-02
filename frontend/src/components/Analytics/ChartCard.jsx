import React from 'react';

const ChartCard = ({ title, children }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col h-full">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">{title}</h3>
      <div className="flex-1 w-full relative h-[300px] min-h-[300px] min-w-0">
        {children}
      </div>
    </div>
  );
};

export default ChartCard;
