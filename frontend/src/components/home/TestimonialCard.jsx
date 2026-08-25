import React from 'react';
import { motion } from 'framer-motion';
import { FiStar } from 'react-icons/fi';

const TestimonialCard = ({ name, cls, feedback, rating }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100"
    >
      <div className="flex text-yellow-400 mb-6">
        {[...Array(5)].map((_, i) => (
          <FiStar key={i} className={i < rating ? 'fill-current' : ''} />
        ))}
      </div>
      <p className="text-gray-700 italic mb-6">"{feedback}"</p>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-lg">
          {name.charAt(0)}
        </div>
        <div>
          <h4 className="font-bold text-gray-900">{name}</h4>
          <p className="text-sm text-gray-500">Class {cls}</p>
        </div>
      </div>
    </motion.div>
  );
};

export default TestimonialCard;
