import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

const ClassCard = ({ classNumber, subjects = [], board }) => {
  const query = new URLSearchParams({ class: String(classNumber) });
  if (board && board !== 'All') query.set('board', board);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-100/60 transition-all group flex flex-col h-full"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
          <span className="text-indigo-700 font-extrabold text-xl group-hover:text-white transition-colors">
            {classNumber}
          </span>
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-700 transition-colors">
          {board && board !== 'All' ? board : 'CBSE / ICSE'}
        </span>
      </div>

      <h3 className="text-xl font-bold text-slate-900 mb-2">Class {classNumber}</h3>
      <p className="text-slate-600 text-sm mb-6 leading-relaxed line-clamp-2 flex-grow">
        {subjects.join(' • ')}
      </p>

      <Link
        to={`/courses?${query.toString()}`}
        className="inline-flex items-center text-sm font-semibold text-indigo-600 group-hover:text-indigo-700"
      >
        Explore Class {classNumber}
        <FiArrowRight className="ml-1.5 group-hover:translate-x-1 transition-transform" />
      </Link>
    </motion.div>
  );
};

export default ClassCard;
