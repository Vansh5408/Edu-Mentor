import React, { useState, useEffect } from 'react';
import { useAssignments } from '../contexts/AssignmentContext';
import { assignmentApi } from '../services/assignmentApi';
import { FiPlus, FiDownload, FiTrash2, FiEdit2, FiCheckSquare } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const AssignmentManager = () => {
  const { assignments, fetchTeacherAssignments, loading } = useAssignments();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', maximumMarks: 100, deadline: '', courseRef: ''
  });
  
  // This should ideally come from a CoursesContext, mocked for now
  const [courses, setCourses] = useState([
    { _id: 'mockCourse123', title: 'Mathematics 101' }
  ]);

  useEffect(() => {
    fetchTeacherAssignments();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await assignmentApi.createAssignment({
        ...formData,
        courseRef: formData.courseRef || courses[0]?._id, 
        status: 'Published'
      });
      alert('Assignment created!');
      setShowForm(false);
      fetchTeacherAssignments();
    } catch (err) {
      alert('Failed to create assignment');
    }
  };

  if (loading && assignments.length === 0) return <div className="p-8">Loading...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Assignment Management</h1>
          <p className="text-gray-500 mt-1">Create, grade, and manage course assignments.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)} 
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-blue-700 transition-colors"
        >
          <FiPlus /> {showForm ? 'Cancel' : 'Create Assignment'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-8 space-y-4">
          <h2 className="text-lg font-bold mb-4">New Assignment</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
              <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Target Course</label>
              <select value={formData.courseRef} onChange={e => setFormData({...formData, courseRef: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl">
                {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
              <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl resize-none" rows={3}></textarea>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Max Marks</label>
              <input type="number" required value={formData.maximumMarks} onChange={e => setFormData({...formData, maximumMarks: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Deadline</label>
              <input type="datetime-local" required value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" />
            </div>
          </div>
          <button type="submit" className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-green-700 transition-colors">Publish Assignment</button>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-sm font-semibold text-gray-600 uppercase tracking-wider">
              <th className="p-4">Title</th>
              <th className="p-4">Marks</th>
              <th className="p-4">Deadline</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {assignments.length === 0 ? (
              <tr><td colSpan="4" className="p-8 text-center text-gray-500">No assignments created yet.</td></tr>
            ) : (
              assignments.map(a => (
                <tr key={a._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium text-gray-900">{a.title}</td>
                  <td className="p-4 text-gray-600">{a.maximumMarks}</td>
                  <td className="p-4 text-gray-600">{new Date(a.deadline).toLocaleDateString()}</td>
                  <td className="p-4 flex justify-end gap-2">
                    <Link to={`/teacher/dashboard/assignments/${a._id}/grade`} className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg font-bold hover:bg-blue-100 transition-colors">
                      <FiCheckSquare /> Grade Subs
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
