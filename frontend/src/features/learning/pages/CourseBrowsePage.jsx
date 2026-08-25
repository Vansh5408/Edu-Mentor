import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLearning } from '../contexts/LearningContext';
import Breadcrumb from '../components/Breadcrumb';
import SearchBar from '../components/SearchBar';
import FilterSidebar from '../components/FilterSidebar';
import CourseCard from '../components/CourseCard';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';

const mockCourses = [
  { id: 1, name: 'Algebra Mastery - Part 1', subject: 'Mathematics', classLevel: '10', teacher: 'Dr. A. Sharma', chapterCount: 8, duration: '12h 30m', rating: 4.8, thumbnail: 'https://images.unsplash.com/photo-1632559648218-c215682855f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80', difficulty: 'Beginner', language: 'English', progress: 0 },
  { id: 2, name: 'Geometry & Theorems', subject: 'Mathematics', classLevel: '10', teacher: 'Prof. Verma', chapterCount: 12, duration: '18h 15m', rating: 4.9, thumbnail: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80', difficulty: 'Intermediate', language: 'Hindi', progress: 45 },
  { id: 3, name: 'Advanced Calculus Intro', subject: 'Mathematics', classLevel: '11', teacher: 'Dr. A. Sharma', chapterCount: 10, duration: '15h 00m', rating: 4.7, thumbnail: 'https://images.unsplash.com/photo-1596496181848-3091d4878b24?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80', difficulty: 'Advanced', language: 'Hinglish', progress: 0 },
];

const CourseBrowsePage = () => {
  const { classId, subjectId } = useParams();
  const { searchQuery, filters } = useLearning();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    setLoading(true);
    
    const timer = setTimeout(() => {
      let filtered = mockCourses;
      
      if (classId) filtered = filtered.filter(c => c.classLevel === classId);
      if (subjectId) {
        
        const subjectMap = { math: 'Mathematics', sci: 'Science', eng: 'English' };
        filtered = filtered.filter(c => c.subject === (subjectMap[subjectId] || subjectId));
      }
      if (searchQuery) filtered = filtered.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
      if (filters.difficulty !== 'All') filtered = filtered.filter(c => c.difficulty === filters.difficulty);
      if (filters.language !== 'All') filtered = filtered.filter(c => c.language === filters.language);

      setCourses(filtered);
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [classId, subjectId, searchQuery, filters]);

  const breadcrumbs = [];
  if (classId) breadcrumbs.push({ label: `Class ${classId}`, path: '/student/classes' });
  if (subjectId && classId) breadcrumbs.push({ label: 'Subjects', path: `/student/subjects/${classId}` });
  breadcrumbs.push({ label: 'Courses' });

  return (
    <div className="pb-10">
      <Breadcrumb items={breadcrumbs} />
      
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            {classId && subjectId ? 'Available Courses' : 'Browse All Courses'}
          </h1>
          <p className="text-gray-500">Find the right course to master your concepts.</p>
        </div>
        <SearchBar />
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <FilterSidebar />
        
        <div className="flex-1">
          {loading ? (
            <LoadingState message="Finding the best courses for you..." />
          ) : courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {courses.map(course => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          ) : (
            <EmptyState 
              title="No courses found" 
              description="We couldn't find any courses matching your current filters or search query."
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseBrowsePage;
