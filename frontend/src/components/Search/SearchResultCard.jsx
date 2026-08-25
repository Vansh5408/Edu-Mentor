import React from 'react';
import CourseResultCard from './CourseResultCard';
import LessonResultCard from './LessonResultCard';
import TeacherResultCard from './TeacherResultCard';
import QuizResultCard from './QuizResultCard';

const SearchResultCard = ({ result }) => {
  switch (result.entityType) {
    case 'Course':
      return <CourseResultCard result={result} />;
    case 'Lesson':
      return <LessonResultCard result={result} />;
    case 'Teacher':
      return <TeacherResultCard result={result} />;
    case 'Quiz':
      return <QuizResultCard result={result} />;
    default:
      
      return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold">{result.title}</h3>
          <p className="text-sm text-gray-500">{result.entityType}</p>
        </div>
      );
  }
};

export default SearchResultCard;
