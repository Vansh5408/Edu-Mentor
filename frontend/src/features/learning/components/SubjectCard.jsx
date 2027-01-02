import React from 'react';
import { motion } from 'framer-motion';
import { FiPlayCircle, FiBook } from 'react-icons/fi';

const SubjectCard = ({ subjectName, icon, chapterCount, courseCount, progress = 0, onClick }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg transition-all cursor-pointer group flex flex-col h-full"
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-6">
        <div className="w-14 h-14 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 rounded-xl flex items-center justify-center text-3xl shadow-sm border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
          {icon}
        </div>
        <div className="text-right">
          <span className="text-2xl font-bold text-gray-900">{progress}%</span>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Mastery</p>
        </div>
      </div>
      
      <h3 className="text-xl font-bold text-gray-900 mb-4">{subjectName}</h3>
      
      <div className="w-full bg-gray-100 rounded-full h-1.5 mb-6">
        <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, Math.max(0, Number(progress) || 0))}%` }}></div>
      </div>
      
      <div className="flex items-center justify-between text-sm text-gray-600 mt-auto pt-4 border-t border-gray-50">
        <span className="flex items-center gap-1.5 font-medium"><FiBook className="text-gray-400" /> {chapterCount} Chapters</span>
        <span className="flex items-center gap-1.5 font-medium"><FiPlayCircle className="text-gray-400" /> {courseCount} Courses</span>
      </div>
    </motion.div>
  );
};

export default SubjectCard;
