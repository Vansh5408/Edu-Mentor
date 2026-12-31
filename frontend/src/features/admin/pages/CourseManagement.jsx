import React, { useState } from 'react';
import { FiCheckCircle, FiBookOpen } from 'react-icons/fi';
import { useAdmin } from '../contexts/AdminContext';
import { adminApi } from '../services/adminApi';

const CourseManagement = () => {
  const { pendingCourses, refreshData, loading, error } = useAdmin();
  const [busyId, setBusyId] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const handleApprove = async (id) => {
    setBusyId(id);
    setFeedback({ type: '', text: '' });
    try {
      await adminApi.approveCourse(id);
      setFeedback({ type: 'success', text: 'Course approved and published.' });
      setSelectedCourse(null);
      refreshData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to approve course.' });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <div className="p-8 text-slate-500 font-medium">Loading courses...</div>;

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Course Approvals</h1>
        <p className="text-slate-500 text-sm mt-1">Review and publish teacher-submitted courses.</p>
      </div>

      {error && (
        <div className="mb-5 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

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

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left min-w-[650px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              <th className="p-4">Course Title</th>
              <th className="p-4">Instructor</th>
              <th className="p-4">Board / Class</th>
              <th className="p-4">Submitted</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {pendingCourses.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-12 text-center text-slate-500">
                  <FiBookOpen className="mx-auto text-4xl text-slate-300 mb-3" />
                  <p className="font-semibold text-slate-700">No pending courses to review.</p>
                </td>
              </tr>
            ) : (
              pendingCourses.map((course) => (
                <tr key={course._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-4 font-semibold text-slate-900">{course.title}</td>
                  <td className="p-4 text-slate-600">{course.createdBy?.fullName || course.createdBy?.name || 'Faculty'}</td>
                  <td className="p-4 text-slate-600">
                    {[course.board, course.classLevel ? `Class ${course.classLevel}` : ''].filter(Boolean).join(' • ') || '—'}
                  </td>
                  <td className="p-4 text-slate-600">
                    {course.createdAt ? new Date(course.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCourse(course)}
                        className="px-3.5 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg"
                      >
                        Review
                      </button>
                      <button
                        type="button"
                        disabled={busyId === course._id}
                        onClick={() => handleApprove(course._id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg disabled:opacity-50"
                      >
                        <FiCheckCircle /> Approve
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">{selectedCourse.title}</h2>
            <p className="text-sm text-slate-600">{selectedCourse.description || 'No description provided.'}</p>
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div><span className="font-bold text-slate-500 block">Board</span>{selectedCourse.board || '—'}</div>
              <div><span className="font-bold text-slate-500 block">Class</span>{selectedCourse.classLevel || '—'}</div>
              <div><span className="font-bold text-slate-500 block">Subject</span>{selectedCourse.subject || '—'}</div>
              <div><span className="font-bold text-slate-500 block">Instructor</span>{selectedCourse.createdBy?.fullName || selectedCourse.createdBy?.name || 'Faculty'}</div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold hover:bg-slate-200"
              >
                Close
              </button>
              <button
                type="button"
                disabled={busyId === selectedCourse._id}
                onClick={() => handleApprove(selectedCourse._id)}
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-50"
              >
                Approve &amp; Publish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseManagement;
