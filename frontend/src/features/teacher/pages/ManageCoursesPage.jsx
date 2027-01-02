import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiTrash2, FiHelpCircle, FiFilePlus, FiBookOpen } from 'react-icons/fi';
import Button from '../../../components/Button/Button';
import { courseApi } from '../../../services/courseApi';
import LoadingState from '../../learning/components/LoadingState';

const ManageCoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await courseApi.getAllCourses({ includeDrafts: true });
      const payload = res?.data?.data ?? res?.data ?? [];
      const list = Array.isArray(payload) ? payload : payload.courses || [];
      setCourses(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      await courseApi.deleteCourse(id);
      setCourses((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete course.');
    }
  };

  if (loading) return <LoadingState message="Loading your courses..." />;

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Manage Courses</h1>
          <p className="text-slate-500 text-sm mt-1">Create courses, attach lessons, and build chapter quizzes.</p>
        </div>
        <Link to="/teacher/dashboard/courses/new">
          <Button className="flex items-center gap-2"><FiPlus /> Create New Course</Button>
        </Link>
      </div>

      {error && (
        <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
              <th className="p-4">Course Title</th>
              <th className="p-4">Board / Class / Subject</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {courses.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-12 text-center text-slate-500">
                  <FiBookOpen className="mx-auto text-4xl text-slate-300 mb-3" />
                  <p className="font-semibold text-slate-700">No courses created yet.</p>
                  <p className="text-sm text-slate-500 mt-1">Start by creating your first structured course.</p>
                </td>
              </tr>
            ) : (
              courses.map((course) => {
                const classLabel = course.classLevel || course.classRef?.number || course.class || '';
                const subjectLabel = course.subject || course.subjectRef?.name || '';
                const boardLabel = course.board || '';
                const statusLabel = course.status || (course.isPublished ? 'Published' : 'Draft');
                const isPublished = statusLabel === 'Published' || course.isPublished === true;
                return (
                  <tr key={course._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 font-semibold text-slate-900">{course.title}</td>
                    <td className="p-4 text-sm text-slate-600">
                      {[boardLabel, classLabel ? `Class ${classLabel}` : '', subjectLabel]
                        .filter(Boolean)
                        .join(' • ') || 'General'}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                          isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/teacher/dashboard/courses/${course._id}/lessons/new`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                          title="Add Lesson"
                        >
                          <FiFilePlus size={14} /> Lesson
                        </Link>
                        <Link
                          to={`/teacher/dashboard/courses/${course._id}/quizzes`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
                          title="Manage Quizzes"
                        >
                          <FiHelpCircle size={14} /> Quizzes
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(course._id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Course"
                          aria-label="Delete Course"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageCoursesPage;
