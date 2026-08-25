import React from 'react';
import { FiMoreHorizontal } from 'react-icons/fi';

const ChartCard = ({ title, data }) => {
  
  const maxVal = Math.max(...data.map(d => d.value));

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col h-full">
      <div className="flex justify-between items-center mb-8">
        <h3 className="font-bold text-gray-900">{title}</h3>
        <button className="text-gray-400 hover:text-gray-600">
          <FiMoreHorizontal size={20} />
        </button>
      </div>
      
      <div className="flex-1 flex items-end justify-between gap-2 mt-auto">
        {data.map((item, idx) => (
          <div key={idx} className="flex flex-col items-center flex-1 group">
            <div className="w-full relative flex justify-center">
              {}
              <div className="absolute -top-8 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                {item.value}h
              </div>
              {}
              <div 
                className={`w-full max-w-[40px] rounded-t-md transition-all duration-500 ${item.active ? 'bg-blue-600' : 'bg-blue-100 group-hover:bg-blue-200'}`}
                style={{ height: `${(item.value / maxVal) * 150}px`, minHeight: '10px' }}
              ></div>
            </div>
            <span className="text-xs text-gray-500 mt-3 font-medium">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChartCard;
