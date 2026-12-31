import React from 'react';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

const StatCard = ({ title, value, icon, trend, trendLabel, colorClass = 'bg-indigo-50 text-indigo-600' }) => {
  const hasTrend = typeof trend === 'number' && !Number.isNaN(trend);
  const isPositive = trend >= 0;

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:-translate-y-0.5 transition-all">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-2xl font-black text-slate-900">{value}</h3>
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 ${colorClass}`}>
          {icon}
        </div>
      </div>

      {hasTrend && (
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <span className={`inline-flex items-center gap-1 ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
            {isPositive ? <FiTrendingUp /> : <FiTrendingDown />}
            {Math.abs(trend)}%
          </span>
          {trendLabel && <span className="text-slate-400 font-medium">{trendLabel}</span>}
        </div>
      )}
    </div>
  );
};

export default StatCard;
