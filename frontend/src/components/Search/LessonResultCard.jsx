import React from 'react';
import { FiVideo, FiPlayCircle, FiClock } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const LessonResultCard = ({ result }) => {
  return (
    <Link to={`/lessons/${result.entityId}`} className="block group">
      <div className="flex bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all duration-300 group-hover:border-blue-200">
        <div className="w-24 sm:w-32 bg-blue-50 dark:bg-gray-700 flex items-center justify-center text-blue-500">
          <FiVideo className="text-3xl opacity-50" />
        </div>
        <div className="p-4 flex-1 flex flex-col justify-center">
          <h3 className="text-base font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors line-clamp-1 mb-1">
            {result.title}
          </h3>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            {result.className && <span>Class: {result.className}</span>}
            {result.subject && <span className="bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">{result.subject}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default LessonResultCard;
