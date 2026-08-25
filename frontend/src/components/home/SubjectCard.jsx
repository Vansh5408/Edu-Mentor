import React from 'react';
import { motion } from 'framer-motion';

const SubjectCard = ({ name, icon, color }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`relative overflow-hidden rounded-2xl p-6 cursor-pointer group shadow-sm hover:shadow-xl transition-shadow border border-gray-100 bg-white`}
    >
      <div className={`absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 rounded-full opacity-10 transition-transform group-hover:scale-150 ${color}`}></div>
      <div className={`text-4xl mb-4 ${color.replace('bg-', 'text-').replace('500', '600')}`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-900">{name}</h3>
    </motion.div>
  );
};

export default SubjectCard;
