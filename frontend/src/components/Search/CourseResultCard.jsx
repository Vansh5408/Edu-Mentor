import React from 'react';
import { FiStar, FiClock, FiUsers } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const CourseResultCard = ({ result }) => {
  return (
    <Link to={`/courses/${result.entityId}`} className="block group">
      <div className="flex flex-col sm:flex-row bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all duration-300 group-hover:border-blue-200 dark:group-hover:border-blue-900">
        <div className="w-full sm:w-48 h-32 sm:h-auto bg-gray-200 dark:bg-gray-700 relative overflow-hidden">
          {result.thumbnail ? (
            <img src={result.thumbnail} alt={result.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 bg-indigo-50 dark:bg-gray-800">
              <span className="text-xs font-semibold uppercase tracking-wider">{result.subject || 'Course'}</span>
            </div>
          )}
          {result.difficulty && (
            <span className="absolute top-2 left-2 px-2 py-1 text-xs font-medium text-white bg-black/50 backdrop-blur-sm rounded-md">
              {result.difficulty}
            </span>
          )}
        </div>
        
        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-1">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                {result.title}
              </h3>
              {Number(result?.rating) > 0 && (
                <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-500 px-2 py-0.5 rounded text-sm font-semibold">
                  <FiStar className="fill-current" />
                  <span>{Number(result.rating).toFixed(1)}</span>
                </div>
              )}
            </div>
            {result.description && (
              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
                {result.description}
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-4 text-xs font-medium text-gray-500 dark:text-gray-400 mt-2">
            {result.subject && (
              <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                {result.subject}
              </span>
            )}
            {result.popularity > 0 && (
              <div className="flex items-center gap-1.5">
                <FiUsers />
                <span>{result.popularity.toLocaleString()} students</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CourseResultCard;
