import React from 'react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
} from 'recharts';

export const StudyTimeChart = ({ data = [] }) => {
  const chartData = (Array.isArray(data) ? data : [])
    .filter((d) => d && (d._id || d.label || d.date))
    .map((d) => {
      const rawDate = d._id || d.date;
      const dateObj = rawDate ? new Date(rawDate) : null;
      const isValidDate = dateObj && !Number.isNaN(dateObj.getTime());
      return {
        name: d.label || (isValidDate ? dateObj.toLocaleDateString('en-US', { weekday: 'short' }) : String(rawDate)),
        minutes: Math.round(Number(d.minutes ?? d.value ?? 0)),
      };
    });

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm w-full">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-slate-900">Daily Learning Time (mins)</h3>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Last 7 Days</span>
      </div>

      {chartData.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <p className="text-sm font-semibold text-slate-600">No study sessions logged yet</p>
          <p className="text-xs text-slate-400 mt-1">Watch a lesson or take a practice test to track daily time.</p>
        </div>
      ) : (
        <div className="w-full h-72 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={8} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 8px 20px -4px rgb(15 23 42 / 0.12)',
                }}
                formatter={(value) => [`${value} mins`, 'Study Time']}
                cursor={{ stroke: '#a5b4fc', strokeWidth: 1, strokeDasharray: '4 4' }}
              />
              <Area
                type="monotone"
                dataKey="minutes"
                stroke="#4f46e5"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorMinutes)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default StudyTimeChart;
