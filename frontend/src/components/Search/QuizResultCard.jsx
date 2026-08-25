import React from 'react';
import { FiAward, FiCheckCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const QuizResultCard = ({ result }) => {
  return (
    <Link to={`/quizzes/${result.entityId}`} className="block group">
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all duration-300 group-hover:border-purple-200">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-600 flex items-center justify-center">
            <FiAward className="text-xl" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white group-hover:text-purple-600 transition-colors line-clamp-1">
              {result.title}
            </h3>
            <span className="text-xs text-gray-500">{result.subject || 'Assessment'}</span>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs font-medium text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-1.5">
            <FiCheckCircle className="text-green-500" />
            <span>{result.difficulty || 'All Levels'}</span>
          </div>
          {result.popularity > 0 && <span>{result.popularity} takes</span>}
        </div>
      </div>
    </Link>
  );
};

export default QuizResultCard;
