import React from 'react';
import { useAdmin } from '../contexts/AdminContext';
import { adminApi } from '../services/adminApi';

const CourseManagement = () => {
  const { pendingCourses, refreshData, loading } = useAdmin();

  const handleApprove = async (id) => {
    try {
      await adminApi.approveCourse(id);
      alert('Course Approved and Published.');
      refreshData();
    } catch (err) {
      alert('Failed to approve course.');
    }
  };

  if (loading) return <div className="p-8">Loading courses...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Course Approvals</h1>
        <p className="text-gray-500 mt-1">Review and publish teacher-submitted courses.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-semibold text-gray-600 text-sm">Course Title</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Instructor</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Submitted</th>
              <th className="p-4 font-semibold text-gray-600 text-sm text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pendingCourses.length === 0 ? (
              <tr><td colSpan="4" className="p-8 text-center text-gray-500">No pending courses to review.</td></tr>
            ) : (
              pendingCourses.map(course => (
                <tr key={course._id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium text-gray-900">{course.title}</td>
                  <td className="p-4 text-sm text-gray-600">{course.createdBy?.name || 'Unknown'}</td>
                  <td className="p-4 text-sm text-gray-600">{new Date(course.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 text-right flex justify-end gap-2">
                    <button className="px-4 py-2 text-sm font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg">Review</button>
                    <button onClick={() => handleApprove(course._id)} className="px-4 py-2 text-sm font-bold bg-green-500 hover:bg-green-600 text-white rounded-lg">Approve</button>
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

export default CourseManagement;
