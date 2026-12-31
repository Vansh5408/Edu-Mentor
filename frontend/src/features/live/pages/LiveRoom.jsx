import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { liveClassApi } from '../services/liveClassApi';
import { FiArrowLeft } from 'react-icons/fi';

const LiveRoom = ({ role }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meetingUrl, setMeetingUrl] = useState('');
  const [title, setTitle] = useState('');

  useEffect(() => {
    const fetchClass = async () => {
      try {
        const res = await liveClassApi.getLiveClassDetails(id);
        setMeetingUrl(res?.data?.data?.meetingUrl || '');
        setTitle(res?.data?.data?.title || '');
      } catch (err) {
        alert('Could not fetch meeting details');
      }
    };
    fetchClass();

    return () => {
      
      if (role === 'Student') {
        liveClassApi.leaveSession(id).catch(console.error);
      }
    };
  }, [id, role]);

  const handleEndOrLeave = async () => {
    if (role === 'Teacher') {
      if(window.confirm('Are you sure you want to end this class for everyone?')) {
        await liveClassApi.endLiveClass(id);
        navigate('/teacher/dashboard/live');
      }
    } else {
      await liveClassApi.leaveSession(id);
      navigate('/student/live');
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-900 overflow-hidden">
      {}
      <div className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 text-white shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(role === 'Teacher' ? '/teacher/dashboard/live' : '/student/live')} className="text-slate-400 hover:text-white transition-colors">
            <FiArrowLeft className="text-2xl" />
          </button>
          <div>
            <h1 className="font-bold">{title || 'Loading Room...'}</h1>
            <span className="text-xs text-red-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> LIVE
            </span>
          </div>
        </div>
        <div>
          <button onClick={handleEndOrLeave} className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors">
            {role === 'Teacher' ? 'End Class' : 'Leave Class'}
          </button>
        </div>
      </div>

      {}
      <div className="flex-1 bg-black w-full relative">
        {meetingUrl ? (
          <iframe 
            src={meetingUrl}
            allow="camera; microphone; fullscreen; display-capture; autoplay"
            className="w-full h-full border-none"
            title="Live Classroom"
          ></iframe>
        ) : (
          <div className="flex h-full items-center justify-center text-slate-500">
            Initializing secure room connection...
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveRoom;
