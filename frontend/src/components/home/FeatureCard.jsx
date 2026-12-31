import React from 'react';
import { motion } from 'framer-motion';

const FeatureCard = ({ icon, title, description }) => {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="bg-white p-7 rounded-2xl shadow-sm border border-slate-200/80 hover:border-indigo-200 hover:shadow-lg transition-all h-full"
    >
      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center text-2xl mb-5">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-2.5">{title}</h3>
      <p className="text-slate-600 text-sm leading-relaxed">{description}</p>
    </motion.div>
  );
};

export default FeatureCard;
