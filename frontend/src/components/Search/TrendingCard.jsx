import React from 'react';
import { FiTrendingUp } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const TrendingCard = ({ term, rank }) => {
  return (
    <Link to={`/student/search?q=${encodeURIComponent(term || '')}`} className="block group">
      <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center font-bold text-sm">
            #{rank}
          </div>
          <span className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 transition-colors">
            {term}
          </span>
        </div>
        <FiTrendingUp className="text-gray-400 group-hover:text-blue-500" />
      </div>
    </Link>
  );
};

export default TrendingCard;
