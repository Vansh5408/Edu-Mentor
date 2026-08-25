import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight, FiBookOpen, FiVideo } from 'react-icons/fi';
import Button from '../../../components/Button/Button';

const ClassCard = ({ className, description, subjectCount, courseCount, icon, onClick }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl transition-all cursor-pointer group flex flex-col h-full relative overflow-hidden"
      onClick={onClick}
    >
      <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-blue-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500 pointer-events-none"></div>
      
      <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-inner relative z-10">
        {icon}
      </div>
      
      <h3 className="text-2xl font-bold text-gray-900 mb-2 relative z-10">Class {className}</h3>
      <p className="text-gray-500 mb-6 flex-grow relative z-10 line-clamp-2">{description}</p>
      
      <div className="flex gap-4 mb-6 relative z-10">
        <div className="flex items-center gap-1 text-sm text-gray-600 font-medium">
          <FiBookOpen className="text-blue-500" /> {subjectCount} Subjects
        </div>
        <div className="flex items-center gap-1 text-sm text-gray-600 font-medium">
          <FiVideo className="text-blue-500" /> {courseCount} Courses
        </div>
      </div>
      
      <Button variant="secondary" className="w-full relative z-10 group-hover:bg-blue-600 group-hover:text-white transition-colors">
        Explore Class <FiArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
      </Button>
    </motion.div>
  );
};

export default ClassCard;
