import React from 'react';
import { FiPlayCircle, FiCheckCircle } from 'react-icons/fi';
import Button from '../../../components/Button/Button';

const CourseCard = ({ title, subject, thumbnail, progress = 0, completedChapters = 0, totalChapters = 0 }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group flex flex-col">
      <div className="relative h-40 overflow-hidden">
        <img src={thumbnail} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <FiPlayCircle className="text-white text-5xl" />
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-1">
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded w-max mb-3">
          {subject}
        </span>
        <h3 className="font-bold text-gray-900 mb-4 line-clamp-2">{title}</h3>
        
        <div className="mt-auto">
          <div className="flex justify-between items-center text-sm mb-2 text-gray-600">
            <span>{progress}% Completed</span>
            <span>{completedChapters}/{totalChapters} Chapters</span>
          </div>
          
          <div className="w-full bg-gray-100 rounded-full h-2 mb-4">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-1000" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          
          <Button variant={progress === 100 ? "secondary" : "primary"} className="w-full flex justify-center">
            {progress === 100 ? (
              <><FiCheckCircle /> Completed</>
            ) : progress > 0 ? (
              'Resume Learning'
            ) : (
              'Start Learning'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
