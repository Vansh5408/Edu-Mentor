import React, { useState } from 'react';
import { FiFilter, FiDownload } from 'react-icons/fi';

const FilterPanel = ({ onFilter, onDownload }) => {
  const [range, setRange] = useState('Last 7 Days');
  const [course, setCourse] = useState('All Courses');

  const handleRangeChange = (e) => {
    const next = e.target.value;
    setRange(next);
    onFilter?.({ range: next, course });
  };

  const handleCourseChange = (e) => {
    const next = e.target.value;
    setCourse(next);
    onFilter?.({ range, course: next });
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-wrap items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-gray-500">
          <FiFilter />
          <span className="text-sm font-medium">Filter by:</span>
        </div>
        <select
          value={range}
          onChange={handleRangeChange}
          aria-label="Date range"
          className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm rounded-lg px-3 py-2 text-gray-700 dark:text-gray-300 focus:ring-blue-500"
        >
          <option>Last 7 Days</option>
          <option>Last 30 Days</option>
          <option>This Year</option>
        </select>
        <select
          value={course}
          onChange={handleCourseChange}
          aria-label="Course filter"
          className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-sm rounded-lg px-3 py-2 text-gray-700 dark:text-gray-300 focus:ring-blue-500"
        >
          <option>All Courses</option>
          <option>Mathematics</option>
          <option>Science</option>
        </select>
      </div>
      <button 
        onClick={onDownload}
        className="flex items-center gap-2 bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        <FiDownload /> Download Report
      </button>
    </div>
  );
};

export default FilterPanel;
