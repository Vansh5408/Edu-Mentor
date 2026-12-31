import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const TONE_MAP = {
  'bg-blue-500': { icon: 'text-blue-600 bg-blue-50', blob: 'bg-blue-500' },
  'bg-green-500': { icon: 'text-emerald-600 bg-emerald-50', blob: 'bg-emerald-500' },
  'bg-emerald-500': { icon: 'text-emerald-600 bg-emerald-50', blob: 'bg-emerald-500' },
  'bg-indigo-500': { icon: 'text-indigo-600 bg-indigo-50', blob: 'bg-indigo-500' },
  'bg-yellow-500': { icon: 'text-amber-600 bg-amber-50', blob: 'bg-amber-500' },
  'bg-amber-500': { icon: 'text-amber-600 bg-amber-50', blob: 'bg-amber-500' },
  'bg-red-500': { icon: 'text-rose-600 bg-rose-50', blob: 'bg-rose-500' },
  'bg-purple-500': { icon: 'text-violet-600 bg-violet-50', blob: 'bg-violet-500' },
  'bg-violet-500': { icon: 'text-violet-600 bg-violet-50', blob: 'bg-violet-500' },
  'bg-orange-500': { icon: 'text-orange-600 bg-orange-50', blob: 'bg-orange-500' },
};

const SubjectCard = ({ name, icon, color = 'bg-indigo-500', countLabel }) => {
  const tone = TONE_MAP[color] || TONE_MAP['bg-indigo-500'];

  return (
    <Link to={`/courses?subject=${encodeURIComponent(name)}`} className="block">
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2 }}
        className="relative overflow-hidden rounded-2xl p-6 cursor-pointer group shadow-sm hover:shadow-lg transition-all border border-slate-200/80 hover:border-indigo-200 bg-white"
      >
        <div
          className={`absolute top-0 right-0 -mt-6 -mr-6 w-24 h-24 rounded-full opacity-10 transition-transform duration-300 group-hover:scale-150 ${tone.blob}`}
        />
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 ${tone.icon}`}>
          {icon}
        </div>
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
          {name}
        </h3>
        {countLabel && <p className="text-xs font-medium text-slate-500 mt-1">{countLabel}</p>}
      </motion.div>
    </Link>
  );
};

export default SubjectCard;
