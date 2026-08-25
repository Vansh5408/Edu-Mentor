import React from 'react';
import { motion } from 'framer-motion';
import { FiStar, FiClock, FiBook, FiUser, FiPlay } from 'react-icons/fi';
import Button from '../../../components/Button/Button';

const CourseCard = ({ course }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 flex flex-col h-full group"
    >
      <div className="relative h-48 overflow-hidden bg-gray-200">
        <img src={course.thumbnail} alt={course.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        
        {}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-md text-xs font-bold text-blue-700 shadow-sm">
          Class {course.classLevel} • {course.subject}
        </div>
        <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-medium text-white flex items-center gap-1 shadow-sm">
          <FiClock /> {course.duration}
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2 gap-2">
          <h3 className="text-lg font-bold text-gray-900 line-clamp-2 leading-tight">{course.name}</h3>
        </div>
        
        <div className="flex items-center text-sm text-gray-500 mb-4 gap-3">
          <span className="flex items-center gap-1.5 font-medium text-yellow-500"><FiStar className="fill-current" /> {course.rating}</span>
          <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
          <span className="flex items-center gap-1.5"><FiBook /> {course.chapterCount} Chapters</span>
        </div>
        
        {course.progress !== undefined && (
          <div className="mb-4">
            <div className="flex justify-between text-xs font-medium text-gray-500 mb-1.5">
              <span>Progress</span>
              <span className="text-blue-600">{course.progress}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div className="bg-blue-600 h-1.5 rounded-full transition-all duration-1000" style={{ width: `${course.progress}%` }}></div>
            </div>
          </div>
        )}
        
        <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <FiUser size={14} />
            </div>
            <div>
              <p className="text-xs text-gray-500 leading-none mb-0.5">Instructor</p>
              <p className="text-sm font-semibold text-gray-900 leading-none">{course.teacher}</p>
            </div>
          </div>
          
          <Button variant="primary" className="px-4 py-2 text-sm rounded-lg flex items-center gap-1.5">
            <FiPlay /> Start
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default CourseCard;
