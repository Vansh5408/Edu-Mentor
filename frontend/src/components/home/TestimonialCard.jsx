import React from 'react';
import { motion } from 'framer-motion';
import { FiStar } from 'react-icons/fi';

const TestimonialCard = ({ name, cls, board, feedback, rating = 5 }) => {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="bg-white p-7 rounded-2xl shadow-sm border border-slate-200/80 hover:shadow-lg transition-all flex flex-col h-full"
    >
      <div className="flex items-center gap-0.5 text-amber-400 mb-5">
        {[...Array(5)].map((_, i) => (
          <FiStar key={i} className={i < rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'} />
        ))}
      </div>
      <p className="text-slate-700 text-sm leading-relaxed mb-6 flex-grow">
        &ldquo;{feedback}&rdquo;
      </p>
      <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
        <div className="w-11 h-11 bg-gradient-to-br from-indigo-100 to-violet-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-base shrink-0">
          {name?.charAt(0) || 'S'}
        </div>
        <div>
          <h4 className="font-bold text-slate-900 text-sm">{name}</h4>
          <p className="text-xs text-slate-500">
            Class {cls}
            {board ? ` • ${board}` : ''}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default TestimonialCard;
