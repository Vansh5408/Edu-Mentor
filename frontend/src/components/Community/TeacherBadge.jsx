import React from 'react';
import { FiCheckCircle } from 'react-icons/fi';

const TeacherBadge = () => {
  return (
    <div className="inline-flex items-center gap-1 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full text-xs font-semibold border border-green-200 dark:border-green-800">
      <FiCheckCircle />
      <span>Teacher</span>
    </div>
  );
};

export default TeacherBadge;
