import React from 'react';

const DashboardCard = ({ title, value, subtext, icon, colorClass = "text-blue-600 bg-blue-50" }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-5 hover:shadow-md transition-shadow">
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ${colorClass}`}>
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-500 mb-1">{title}</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-gray-900">{value}</span>
          {subtext && <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{subtext}</span>}
        </div>
      </div>
    </div>
  );
};

export default DashboardCard;
