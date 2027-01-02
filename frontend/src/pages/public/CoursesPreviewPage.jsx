import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FiSearch, FiBookOpen, FiRefreshCw, FiFilter, FiPlayCircle } from 'react-icons/fi';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import CourseCard from '../../components/home/CourseCard';
import { courseApi } from '../../services/courseApi';
import { extractApiError } from '../../utils/roleUtils';

const BOARDS = ['All', 'CBSE', 'ICSE'];
const CLASSES = ['All', '6', '7', '8', '9', '10', '11', '12'];
const SUBJECTS = [
  'All',
  'Mathematics',
  'Science',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'Social Science',
  'Computer Science',
];

const CoursesPreviewPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const board = searchParams.get('board') || 'All';
  const classLevel = searchParams.get('class') || 'All';
  const subject = searchParams.get('subject') || 'All';
  const urlQuery = searchParams.get('q') || '';
  const [searchTerm, setSearchTerm] = useState(urlQuery);

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearchTerm(urlQuery);
  }, [urlQuery]);

  const updateFilterParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (board !== 'All') params.board = board;
      if (classLevel !== 'All') params.classLevel = classLevel;
      if (subject !== 'All') params.subject = subject;
      if (urlQuery.trim()) params.search = urlQuery.trim();

      const res = await courseApi.getAllCourses(params);
      const payload = res.data?.data ?? res.data;
      const list = Array.isArray(payload?.courses)
        ? payload.courses
        : Array.isArray(payload)
          ? payload
          : [];
      setCourses(list);
    } catch (err) {
      setError(extractApiError(err, 'Could not load courses from the server.'));
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, [board, classLevel, subject, urlQuery]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) {
      next.set('q', value);
    } else {
      next.delete('q');
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-3">
                Course Catalog
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                CBSE &amp; ICSE Courses
              </h1>
              <p className="text-slate-600 mt-2 max-w-2xl">
                Filter structured lessons by board, class, and subject — or jump straight into a custom chapter-wise mock test.
              </p>
            </div>
            <Link
              to="/student/quizzes"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shadow-sm self-start lg:self-auto transition-colors"
            >
              <FiPlayCircle size={18} />
              Launch Mock Test Engine
            </Link>
          </div>

          {/* Filter Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 mb-10 space-y-5">
            <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search courses by title or topic..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-900"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1 inline-flex items-center gap-1">
                  <FiFilter size={12} /> Board:
                </span>
                {BOARDS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => updateFilterParam('board', b)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                      board === b
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">Class:</span>
              {CLASSES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => updateFilterParam('class', c)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    classLevel === c
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {c === 'All' ? 'All Classes' : `Class ${c}`}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">Subject:</span>
              {SUBJECTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateFilterParam('subject', s)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    subject === s
                      ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                      : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {s}
                </button>
              ))}
              {(board !== 'All' || classLevel !== 'All' || subject !== 'All' || searchTerm) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-auto text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Results */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
                  <div className="h-44 bg-slate-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-slate-200 rounded w-3/4" />
                    <div className="h-4 bg-slate-100 rounded w-1/2" />
                    <div className="h-8 bg-slate-100 rounded w-full mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-white rounded-2xl border border-red-200 p-10 text-center max-w-lg mx-auto">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Unable to load courses</h3>
              <p className="text-sm text-slate-600 mb-5">{error}</p>
              <button
                type="button"
                onClick={fetchCourses}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
              >
                <FiRefreshCw size={15} />
                Try Again
              </button>
            </div>
          ) : courses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <FiBookOpen className="mx-auto text-4xl text-slate-300 mb-4" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">No courses match these filters</h3>
              <p className="text-sm text-slate-600 mb-6">
                Try clearing your filters or jump straight into a custom practice quiz.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200"
                >
                  Show All Courses
                </button>
                <Link
                  to="/student/quizzes"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                >
                  Take a Practice Test
                </Link>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-slate-600 font-medium mb-5">
                Showing <span className="font-bold text-slate-900">{courses.length}</span> course{courses.length === 1 ? '' : 's'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {courses.map((course) => (
                  <CourseCard
                    key={course._id || course.id}
                    id={course._id || course.id}
                    title={course.title}
                    thumbnail={course.thumbnail}
                    board={course.board}
                    className={course.classLevel || course.classRef?.number || course.class}
                    subject={course.subject || course.subjectRef?.name}
                    chapterCount={course.totalChapters ?? course.chapters?.length ?? course.chapterCount ?? 0}
                    teacher={course.teacherRef?.fullName || course.instructor?.fullName || course.teacher?.fullName || 'EduMentor Faculty'}
                    rating={course.rating ?? 4.8}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CoursesPreviewPage;
