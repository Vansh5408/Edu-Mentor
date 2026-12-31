import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLearning } from '../contexts/LearningContext';
import Breadcrumb from '../components/Breadcrumb';
import SearchBar from '../components/SearchBar';
import FilterSidebar from '../components/FilterSidebar';
import CourseCard from '../components/CourseCard';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import { courseApi } from '../../../services/courseApi';

const CourseBrowsePage = () => {
  const { classId, subjectId } = useParams();
  const { searchQuery, filters } = useLearning();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadCourses = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (classId) params.classLevel = classId;
        if (subjectId) params.subject = subjectId;
        if (searchQuery) params.search = searchQuery;
        if (filters.difficulty && filters.difficulty !== 'All') params.difficulty = filters.difficulty;
        if (filters.language && filters.language !== 'All') params.language = filters.language;

        const res = await courseApi.getAllCourses(params);
        if (!active) return;
        const payload = res?.data?.data ?? res?.data ?? [];
        const list = Array.isArray(payload) ? payload : payload.courses || [];

        const normalized = (Array.isArray(list) ? list : []).map((c) => ({
          id: c._id,
          _id: c._id,
          name: c.title,
          title: c.title,
          board: c.board,
          subject: c.subject || c.subjectRef?.name || 'General',
          classLevel: String(c.classLevel || c.classRef?.number || ''),
          teacher: c.createdBy?.fullName || c.createdBy?.name || c.instructor?.name || 'EduMentor Faculty',
          chapterCount: c.chapterCount || c.chapters?.length || 0,
          duration: c.duration || 'Self-paced',
          rating: c.rating || 4.8,
          thumbnail: c.thumbnail || '',
          difficulty: c.difficultyLevel || c.difficulty || 'Intermediate',
          language: c.language || 'English',
          progress: c.progress || 0,
        }));

        setCourses(normalized);
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load courses right now.');
        setCourses([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCourses();
    return () => {
      active = false;
    };
  }, [classId, subjectId, searchQuery, filters]);

  const breadcrumbs = [];
  if (classId) breadcrumbs.push({ label: `Class ${classId}`, path: '/student/classes' });
  if (subjectId && classId) breadcrumbs.push({ label: 'Subjects', path: `/student/subjects/${classId}` });
  breadcrumbs.push({ label: 'Courses' });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-12">
      <Breadcrumb items={breadcrumbs} />

      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1">
            {classId && subjectId ? 'Available Courses' : 'Browse All Courses'}
          </h1>
          <p className="text-slate-500 text-sm">Explore structured CBSE &amp; ICSE courses aligned with your syllabus.</p>
        </div>
        <SearchBar />
      </div>

      {error && (
        <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        <FilterSidebar />

        <div className="flex-1">
          {loading ? (
            <LoadingState message="Loading courses from catalog..." />
          ) : courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {courses.map((course) => (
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
