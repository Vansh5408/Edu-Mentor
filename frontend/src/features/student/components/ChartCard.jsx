import React from 'react';

const ChartCard = ({ title, data = [] }) => {
  const safeData = Array.isArray(data) ? data : [];
  const maxVal = Math.max(1, ...safeData.map((d) => Number(d.value) || 0));

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-slate-900">{title}</h3>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">7 Days</span>
      </div>

      {safeData.length === 0 ? (
        <div className="flex-1 min-h-[150px] flex items-center justify-center text-sm text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          No study activity recorded yet.
        </div>
      ) : (
        <div className="flex-1 flex items-end justify-between gap-2 mt-auto min-h-[150px]">
          {safeData.map((item, idx) => (
            <div key={item.label || idx} className="flex flex-col items-center flex-1 group">
              <div className="w-full relative flex justify-center">
                <div className="absolute -top-8 bg-slate-900 text-white text-[10px] font-semibold py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {item.value}m
                </div>
                <div
                  className={`w-full max-w-[36px] rounded-t-lg transition-all duration-500 ${
                    item.active ? 'bg-indigo-600' : 'bg-indigo-100 group-hover:bg-indigo-300'
                  }`}
                  style={{ height: `${Math.max(10, ((Number(item.value) || 0) / maxVal) * 140)}px` }}
                />
              </div>
              <span className="text-xs text-slate-500 mt-2.5 font-medium">{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChartCard;
