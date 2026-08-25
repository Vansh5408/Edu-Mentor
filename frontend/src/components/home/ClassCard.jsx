import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

const ClassCard = ({ classNumber, subjects }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl transition-all group"
    >
      <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors">
        <span className="text-blue-600 font-bold text-xl group-hover:text-white transition-colors">{classNumber}</span>
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">Class {classNumber}</h3>
      <p className="text-gray-500 text-sm mb-6 line-clamp-2">
        {subjects.join(' • ')}
      </p>
      <Link to={`/courses?class=${classNumber}`} className="inline-flex items-center text-blue-600 font-medium group-hover:text-blue-700">
        Explore Courses <FiArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
      </Link>
    </motion.div>
  );
};

export default ClassCard;
