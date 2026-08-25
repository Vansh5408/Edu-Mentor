import React from 'react';
import { FiBook, FiVideo, FiUser, FiFileText, FiAward } from 'react-icons/fi';

const getTypeIcon = (type) => {
  switch (type) {
    case 'Course': return <FiBook className="text-indigo-500" />;
    case 'Lesson': return <FiVideo className="text-blue-500" />;
    case 'Teacher': return <FiUser className="text-green-500" />;
    case 'Quiz': return <FiAward className="text-purple-500" />;
    case 'Resource': return <FiFileText className="text-orange-500" />;
    default: return <FiBook className="text-gray-500" />;
  }
};

const SuggestionList = ({ suggestions, onItemClick }) => {
  return (
    <ul className="py-1">
      {suggestions.map((item, idx) => (
        <li key={idx}>
          <button
            onClick={() => onItemClick(item.text)}
            className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              {getTypeIcon(item.type)}
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                {item.text}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {item.type}
              </div>
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default SuggestionList;
