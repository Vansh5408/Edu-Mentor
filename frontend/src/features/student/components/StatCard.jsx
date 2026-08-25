import React from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

const StatCard = ({ title, value, icon, trend, trendLabel, colorClass = "bg-blue-50 text-blue-600" }) => {
  const isPositive = trend >= 0;

  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${colorClass}`}>
          {icon}
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <div className={`flex items-center gap-1 text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
          {isPositive ? <FiTrendingUp /> : <FiTrendingDown />}
          <span>{Math.abs(trend)}%</span>
        </div>
        <span className="text-sm text-gray-400">{trendLabel}</span>
      </div>
    </motion.div>
  );
};

export default StatCard;
