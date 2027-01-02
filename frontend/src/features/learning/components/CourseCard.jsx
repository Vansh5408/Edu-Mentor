import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiClock, FiBook, FiUser, FiPlay, FiBookOpen } from 'react-icons/fi';
import Button from '../../../components/Button/Button';

const CourseCard = ({ course }) => {
  const courseId = course._id || course.id;
  const targetUrl = courseId ? `/student/course/${courseId}` : '/student/courses';

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-slate-200/80 flex flex-col h-full group"
    >
      <div className="relative h-44 overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.name || course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <FiBookOpen className="text-white/50 text-5xl" />
        )}

        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-[11px] font-bold text-indigo-700 shadow-xs">
          {[course.board, course.classLevel ? `Class ${course.classLevel}` : '', course.subject]
            .filter(Boolean)
            .join(' • ')}
        </div>
        {course.duration && (
          <div className="absolute bottom-3 right-3 bg-slate-900/75 backdrop-blur-xs px-2 py-1 rounded-md text-[11px] font-medium text-white flex items-center gap-1">
            <FiClock /> {course.duration}
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-base font-bold text-slate-900 line-clamp-2 leading-snug mb-2">
          {course.name || course.title}
        </h3>

        <div className="flex items-center text-xs text-slate-500 mb-4 gap-3 font-medium">
          <span className="flex items-center gap-1 text-amber-500 font-bold">
            <FiStar className="fill-current" /> {course.rating || '4.8'}
          </span>
          <span className="w-1 h-1 bg-slate-300 rounded-full" />
          <span className="flex items-center gap-1">
            <FiBook /> {course.chapterCount || 0} Chapters
          </span>
        </div>

        {course.progress !== undefined && course.progress > 0 && (
          <div className="mb-4">
            <div className="flex justify-between text-xs font-medium text-slate-500 mb-1">
              <span>Progress</span>
              <span className="text-indigo-600 font-bold">{course.progress}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <div
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, Number(course.progress) || 0))}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shrink-0">
              <FiUser size={14} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400 uppercase font-bold leading-none mb-0.5">Faculty</p>
              <p className="text-xs font-semibold text-slate-900 leading-none truncate">{course.teacher || 'EduMentor'}</p>
            </div>
          </div>

          <Link to={targetUrl}>
            <Button variant="primary" className="px-3.5 py-2 text-xs rounded-lg flex items-center gap-1.5">
              <FiPlay size={12} /> Start
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default CourseCard;
