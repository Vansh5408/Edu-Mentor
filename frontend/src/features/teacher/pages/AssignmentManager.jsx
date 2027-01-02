import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiCheckSquare } from 'react-icons/fi';
import { useAssignments } from '../../assignments/contexts/AssignmentContext';
import { assignmentApi } from '../services/assignmentApi';
import { courseApi } from '../../../services/courseApi';

const AssignmentManager = () => {
  const { assignments, fetchTeacherAssignments, loading } = useAssignments();
  const [showForm, setShowForm] = useState(false);
  const [courses, setCourses] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    maximumMarks: 100,
    deadline: '',
    courseRef: '',
  });

  useEffect(() => {
    fetchTeacherAssignments();
  }, [fetchTeacherAssignments]);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const res = await courseApi.getAllCourses({ includeDrafts: true });
        const payload = res?.data?.data ?? res?.data ?? [];
        const list = Array.isArray(payload) ? payload : payload.courses || [];
        setCourses(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error('Failed to load courses for assignment selector', err);
        setFeedback({ type: 'error', text: err.response?.data?.message || 'Unable to load courses.' });
      }
    };
    loadCourses();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      await assignmentApi.createAssignment({
        ...formData,
        maximumMarks: Number(formData.maximumMarks),
        courseRef: formData.courseRef || courses[0]?._id || undefined,
        status: 'Published',
      });
      setFeedback({ type: 'success', text: 'Assignment published successfully.' });
      setFormData({ title: '', description: '', maximumMarks: 100, deadline: '', courseRef: '' });
      setShowForm(false);
      fetchTeacherAssignments();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to create assignment.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && assignments.length === 0) return <div className="p-8 text-slate-500">Loading assignments...</div>;

  return (
    <div className="p-6 sm:p-8 max-w-6xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Assignment Management</h1>
          <p className="text-slate-500 text-sm mt-1">Create, grade, and manage course assignments.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <FiPlus /> {showForm ? 'Cancel' : 'Create Assignment'}
        </button>
      </div>

      {feedback.text && (
        <div
          className={`mb-5 px-4 py-3 rounded-xl text-sm font-medium border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-8 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 mb-2">New Assignment</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Target Course</label>
              <select
                value={formData.courseRef}
                onChange={(e) => setFormData({ ...formData, courseRef: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                required={courses.length > 0}
              >
                <option value="">{courses.length > 0 ? 'Select course...' : 'No courses available'}</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.title}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl resize-none focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Max Marks</label>
              <input
                type="number"
                required
                min="1"
                value={formData.maximumMarks}
                onChange={(e) => setFormData({ ...formData, maximumMarks: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Deadline</label>
              <input
                type="datetime-local"
                required
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Publishing...' : 'Publish Assignment'}
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <th className="p-4">Title</th>
              <th className="p-4">Marks</th>
              <th className="p-4">Deadline</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-slate-100">
            {assignments.length === 0 ? (
              <tr><td colSpan="4" className="p-10 text-center text-slate-500">No assignments created yet.</td></tr>
            ) : (
              assignments.map((a) => (
                <tr key={a._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-4 font-semibold text-slate-900">{a.title}</td>
                  <td className="p-4 text-slate-600">{a.maximumMarks}</td>
                  <td className="p-4 text-slate-600">{a.deadline ? new Date(a.deadline).toLocaleDateString() : '—'}</td>
                  <td className="p-4 text-right">
                    <Link
                      to={`/teacher/dashboard/assignments/${a._id}/grade`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors"
                    >
                      <FiCheckSquare /> Grade Submissions
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AssignmentManager;
