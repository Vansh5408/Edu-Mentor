import React, { useState, useEffect } from 'react';
import { useLiveClasses } from '../contexts/LiveClassContext';
import { liveClassApi } from '../services/liveClassApi';
import { courseApi } from '../../../services/courseApi';
import { FiPlus, FiVideo, FiUsers, FiClock } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const formatDateTime = (value) => {
  if (!value) return 'TBD';
  const dt = new Date(value);
  return Number.isNaN(dt.getTime()) ? 'TBD' : dt.toLocaleString();
};

const TeacherLiveDashboard = () => {
  const { classes, fetchClasses, createClass, loading } = useLiveClasses();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', courseRef: '', scheduledStartTime: '', scheduledEndTime: '' });
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  useEffect(() => {
    let active = true;
    const loadCourses = async () => {
      setCoursesLoading(true);
      try {
        const res = await courseApi.getAllCourses({ includeDrafts: true });
        const payload = res?.data?.data ?? res?.data ?? [];
        const list = Array.isArray(payload) ? payload : payload.courses || [];
        if (active) setCourses(Array.isArray(list) ? list : []);
      } catch (err) {
        if (active) {
          setCourses([]);
          setError(err?.response?.data?.message || err?.message || 'Unable to load courses.');
        }
      } finally {
        if (active) setCoursesLoading(false);
      }
    };
    loadCourses();
    return () => { active = false; };
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');

    const courseRef = formData.courseRef || courses[0]?._id || '';
    if (!courseRef) {
      setError('Please create or select a course before scheduling a live class.');
      return;
    }

    const start = new Date(formData.scheduledStartTime);
    const end = new Date(formData.scheduledEndTime);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      setError('Please provide valid start and end times.');
      return;
    }
    if (end <= start) {
      setError('End time must be after start time.');
      return;
    }

    try {
      await createClass({ ...formData, courseRef });
      setFormData({ title: '', courseRef: '', scheduledStartTime: '', scheduledEndTime: '' });
      setShowForm(false);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to schedule class.');
    }
  };

  const handleStart = async (id) => {
    setError('');
    try {
      await liveClassApi.startLiveClass(id);
      navigate(`/teacher/dashboard/live/${id}/room`);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Error starting class.');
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

      {error && (
        <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-8 space-y-4">
          <h2 className="text-lg font-bold mb-4">Schedule a Live Class</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
              <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Target Course</label>
              <select
                required
                disabled={coursesLoading || courses.length === 0}
                value={formData.courseRef || courses[0]?._id || ''}
                onChange={e => setFormData({...formData, courseRef: e.target.value})}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl disabled:opacity-60"
              >
                {courses.length === 0 ? (
                  <option value="">{coursesLoading ? 'Loading courses...' : 'No courses available'}</option>
                ) : (
                  courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)
                )}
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
          <button
            type="submit"
            disabled={coursesLoading || courses.length === 0}
            className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700 disabled:opacity-50"
          >
            Schedule
          </button>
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
                    <span className="flex items-center gap-1"><FiClock /> {formatDateTime(c.scheduledStartTime)}</span>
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
