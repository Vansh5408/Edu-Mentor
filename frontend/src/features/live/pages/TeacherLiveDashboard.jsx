import React, { useState, useEffect } from 'react';
import { useLiveClasses } from '../contexts/LiveClassContext';
import { liveClassApi } from '../services/liveClassApi';
import { FiPlus, FiVideo, FiUsers, FiClock } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const TeacherLiveDashboard = () => {
  const { classes, fetchClasses, createClass, loading } = useLiveClasses();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', courseRef: '', scheduledStartTime: '', scheduledEndTime: '' });
  const navigate = useNavigate();

  // Mock courses for form
  const [courses, setCourses] = useState([{ _id: 'mockCourse', title: 'Mathematics 101' }]);

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createClass({ ...formData, courseRef: formData.courseRef || courses[0]._id });
      alert('Class Scheduled!');
      setShowForm(false);
    } catch (err) {
      alert('Failed to schedule class');
    }
  };

  const handleStart = async (id) => {
    try {
      await liveClassApi.startLiveClass(id);
      navigate(`/teacher/dashboard/live/${id}/room`);
    } catch (err) {
      alert('Error starting class');
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Live Classes</h1>
          <p className="text-gray-500 mt-1">Schedule and manage virtual classrooms.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-blue-700">
          <FiPlus /> Schedule Class
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-8 space-y-4">
          <h2 className="text-lg font-bold mb-4">Schedule a Live Class</h2>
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
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Start Time</label>
              <input type="datetime-local" required value={formData.scheduledStartTime} onChange={e => setFormData({...formData, scheduledStartTime: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">End Time</label>
              <input type="datetime-local" required value={formData.scheduledEndTime} onChange={e => setFormData({...formData, scheduledEndTime: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" />
            </div>
          </div>
          <button type="submit" className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700">Schedule</button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4">
        {loading && <p>Loading classes...</p>}
        {classes.length === 0 && !loading ? (
          <div className="bg-white p-8 rounded-2xl text-center text-gray-500 border border-gray-100">No upcoming live classes.</div>
        ) : (
          classes.map(c => (
            <div key={c._id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex justify-between items-center hover:shadow-md transition-shadow">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center text-xl">
                  <FiVideo />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900">{c.title}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                    <span className="flex items-center gap-1"><FiClock /> {new Date(c.scheduledStartTime).toLocaleString()}</span>
                    <span className={`font-bold ${c.status === 'Live' ? 'text-red-600' : 'text-blue-600'}`}>Status: {c.status}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-bold hover:bg-gray-200"><FiUsers className="inline mr-2"/> Attendance</button>
                {c.status !== 'Completed' && c.status !== 'Cancelled' && (
                  <button onClick={() => handleStart(c._id)} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-md">
                    {c.status === 'Live' ? 'Rejoin Class' : 'Start Class'}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TeacherLiveDashboard;
