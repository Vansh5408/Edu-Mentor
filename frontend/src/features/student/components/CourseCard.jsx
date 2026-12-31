import React from 'react';
import { Link } from 'react-router-dom';
import { FiPlayCircle, FiCheckCircle, FiBookOpen } from 'react-icons/fi';
import Button from '../../../components/Button/Button';

const CourseCard = ({ courseId, title, subject, board, thumbnail, progress = 0, completedChapters = 0, totalChapters = 0 }) => {
  const safeProgress = Math.min(100, Math.max(0, Number(progress) || 0));
  const linkTo = courseId ? `/student/course/${courseId}` : '/student/courses';

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group flex flex-col">
      <div className="relative h-36 overflow-hidden bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <FiBookOpen className="text-white/50 text-5xl" />
        )}
        <div className="absolute inset-0 bg-slate-900/35 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <FiPlayCircle className="text-white text-5xl" />
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {board && (
            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
              {board}
            </span>
          )}
          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
            {subject || 'General'}
          </span>
        </div>
        <h3 className="font-bold text-slate-900 mb-4 line-clamp-2 text-sm sm:text-base">{title}</h3>

        <div className="mt-auto">
          {totalChapters > 0 && (
            <>
              <div className="flex justify-between items-center text-xs mb-1.5 text-slate-500 font-medium">
                <span>{safeProgress}% Completed</span>
                <span>{completedChapters}/{totalChapters} Chapters</span>
              </div>

              <div className="w-full bg-slate-100 rounded-full h-2 mb-4">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${safeProgress}%` }}
                />
              </div>
            </>
          )}

          <Link to={linkTo} className="block">
            <Button variant={safeProgress === 100 ? 'secondary' : 'primary'} className="w-full flex justify-center text-sm">
              {safeProgress === 100 ? (
                <><FiCheckCircle /> Completed</>
              ) : safeProgress > 0 ? (
                'Resume Learning'
              ) : (
                'Open Course'
              )}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
