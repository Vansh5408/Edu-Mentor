import React from 'react';
import { FiUser, FiStar } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const TeacherResultCard = ({ result }) => {
  return (
    <Link to={`/teachers/${result.entityId}`} className="block group">
      <div className="flex items-center gap-4 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300">
        <div className="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden flex-shrink-0">
          {result.thumbnail ? (
            <img src={result.thumbnail} alt={result.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <FiUser className="text-2xl" />
            </div>
          )}
        </div>
        <div className="flex-1">
          <h3 className="text-base font-bold text-gray-900 dark:text-white group-hover:text-green-600 transition-colors">
            {result.title}
          </h3>
          <p className="text-sm text-gray-500 line-clamp-1">{result.subject || 'Instructor'}</p>
          {Number(result?.rating) > 0 && (
            <div className="flex items-center gap-1 text-xs text-yellow-600 mt-1 font-medium">
              <FiStar className="fill-current" />
              <span>{Number(result.rating).toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default TeacherResultCard;
