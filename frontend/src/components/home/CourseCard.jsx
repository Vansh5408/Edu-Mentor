import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiStar, FiBook, FiUser, FiArrowRight } from 'react-icons/fi';
import { motion } from 'framer-motion';

const CourseCard = ({
  id,
  title,
  thumbnail,
  className,
  board,
  subject,
  chapterCount,
  teacher,
  rating,
  to,
}) => {
  const [imgError, setImgError] = useState(false);
  const destination = to || (id ? `/student/course/${id}` : `/courses${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-slate-200/80 transition-all border border-slate-200/80 flex flex-col h-full group"
    >
      <div className="relative h-44 w-full bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 overflow-hidden">
        {thumbnail && !imgError ? (
          <img
            src={thumbnail}
            alt={title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-white p-6 text-center">
            <FiBook size={32} className="opacity-80 mb-2" />
            <span className="text-sm font-bold uppercase tracking-wider opacity-90">
              {subject || 'Course'}
            </span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {board && (
            <span className="bg-indigo-600 text-white px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm">
              {board}
            </span>
          )}
          <span className="bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-800 shadow-sm">
            {className ? `Class ${className}` : 'All Classes'}
            {subject ? ` • ${subject}` : ''}
          </span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-slate-900 mb-3 line-clamp-2 group-hover:text-indigo-700 transition-colors">
          {title}
        </h3>

        <div className="flex items-center text-xs font-medium text-slate-500 mb-4 gap-4">
          <span className="inline-flex items-center gap-1.5">
            <FiBook className="text-indigo-500" />
            {chapterCount ?? 0} Chapters
          </span>
          {rating != null && (
            <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
              <FiStar className="fill-amber-400 text-amber-400" />
              {Number(rating).toFixed(1)}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 shrink-0 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
              <FiUser size={14} />
            </div>
            <span className="text-xs font-semibold text-slate-700 truncate">
              {teacher || 'EduMentor Faculty'}
            </span>
          </div>
          <Link
            to={destination}
            className="inline-flex items-center gap-1 text-indigo-600 font-semibold text-sm hover:text-indigo-800 shrink-0"
          >
            Explore
            <FiArrowRight size={14} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default CourseCard;
