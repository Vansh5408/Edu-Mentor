import React from 'react';
import { FiStar, FiBook, FiUser } from 'react-icons/fi';
import { motion } from 'framer-motion';

const CourseCard = ({ title, thumbnail, className, subject, chapterCount, teacher, rating }) => {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 flex flex-col"
    >
      <div className="relative h-48 w-full">
        <img src={thumbnail} alt={title} className="w-full h-full object-cover" />
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-blue-700">
          Class {className} • {subject}
        </div>
      </div>
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2">{title}</h3>
        
        <div className="flex items-center text-sm text-gray-500 mb-4 gap-4">
          <span className="flex items-center gap-1"><FiBook /> {chapterCount} Chapters</span>
          <span className="flex items-center gap-1 text-yellow-500 font-medium"><FiStar className="fill-current" /> {rating}</span>
        </div>
        
        <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-500"><FiUser /></div>
            <span className="text-sm font-medium text-gray-700">{teacher}</span>
          </div>
          <button className="text-blue-600 font-semibold text-sm hover:text-blue-700">Explore</button>
        </div>
      </div>
    </motion.div>
  );
};

export default CourseCard;
