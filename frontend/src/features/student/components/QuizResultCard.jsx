import React from 'react';
import { FiClock, FiTarget } from 'react-icons/fi';

const QuizResultCard = ({ title, subject, score, total, date }) => {
  const percentage = (score / total) * 100;
  let color = 'text-green-600 bg-green-50';
  if (percentage < 50) color = 'text-red-600 bg-red-50';
  else if (percentage < 80) color = 'text-yellow-600 bg-yellow-50';

  return (
    <div className="p-4 border border-gray-100 rounded-xl flex items-center justify-between hover:border-gray-300 transition-colors bg-white">
      <div>
        <h4 className="font-bold text-gray-900 mb-1">{title}</h4>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="font-medium bg-gray-100 px-2 py-0.5 rounded">{subject}</span>
          <span className="flex items-center gap-1"><FiClock /> {date}</span>
        </div>
      </div>
      
      <div className={`flex flex-col items-center px-4 py-2 rounded-lg ${color}`}>
        <span className="font-bold text-lg leading-none">{score}/{total}</span>
        <span className="text-[10px] uppercase font-bold tracking-wider mt-1 flex items-center gap-1">
          <FiTarget /> Score
        </span>
      </div>
    </div>
  );
};

export default QuizResultCard;
