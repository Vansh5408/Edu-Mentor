import React, { useEffect, useState } from 'react';
import { useLiveClasses } from '../contexts/LiveClassContext';
import { FiVideo, FiClock } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { liveClassApi } from '../services/liveClassApi';

const formatDateTime = (value) => {
  if (!value) return 'TBD';
  const dt = new Date(value);
  return Number.isNaN(dt.getTime()) ? 'TBD' : dt.toLocaleString();
};

const StudentLiveDashboard = () => {
  const { classes, fetchClasses, loading } = useLiveClasses();
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  const handleJoin = async (id, status) => {
    if (status !== 'Live') return;
    setError('');
    try {
      await liveClassApi.joinSession(id);
      navigate(`/student/live/${id}/room`);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Error joining class.');
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Upcoming Live Classes</h1>
        <p className="text-gray-500 mt-1">Join your scheduled sessions here.</p>
      </div>

      {error && (
        <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid gap-6">
        {loading && <p>Loading schedule...</p>}
        {classes.length === 0 && !loading && (
          <div className="bg-white p-8 rounded-2xl text-center text-gray-500 border border-gray-100">You have no upcoming live classes.</div>
        )}

        {classes.map(c => (
          <div key={c._id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
            <div className="flex gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${c.status === 'Live' ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-blue-50 text-blue-600'}`}>
                <FiVideo />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900">{c.title}</h3>
                <p className="text-sm text-gray-500 font-medium">{c.courseRef?.title}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500 mt-2">
                  <span className="flex items-center gap-1"><FiClock /> {formatDateTime(c.scheduledStartTime)}</span>
                  <span>Teacher: {c.teacherRef?.name || 'Instructor'}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={c.status !== 'Live'}
              onClick={() => handleJoin(c._id, c.status)}
              className={`px-8 py-3 rounded-xl font-bold shadow-md transition-colors ${c.status === 'Live' ? 'bg-red-600 text-white hover:bg-red-700 shadow-red-600/30' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
            >
              {c.status === 'Live' ? 'Join Now' : 'Not Started'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentLiveDashboard;
