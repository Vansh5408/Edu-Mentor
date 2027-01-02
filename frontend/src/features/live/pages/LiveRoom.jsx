import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { liveClassApi } from '../services/liveClassApi';
import { FiArrowLeft } from 'react-icons/fi';

const isSafeMeetingUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const LiveRoom = ({ role }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const normalizedRole = String(role || '').toLowerCase();
  const isTeacher = normalizedRole === 'teacher';
  const isStudent = normalizedRole === 'student';

  const [meetingUrl, setMeetingUrl] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const joinedRef = useRef(false);
  const leavingRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    joinedRef.current = false;
    leavingRef.current = false;

    const fetchClass = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await liveClassApi.getLiveClassDetails(id);
        if (!mounted) return;
        const rawUrl = res?.data?.data?.meetingUrl || '';
        setTitle(res?.data?.data?.title || '');
        if (rawUrl && !isSafeMeetingUrl(rawUrl)) {
          setMeetingUrl('');
          setError('Invalid meeting URL protocol. Only http/https rooms are allowed.');
        } else {
          setMeetingUrl(rawUrl);
          if (rawUrl && isStudent) {
            joinedRef.current = true;
          }
        }
      } catch (err) {
        if (!mounted) return;
        setMeetingUrl('');
        setError(err?.response?.data?.message || err?.message || 'Could not fetch meeting details.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchClass();

    return () => {
      mounted = false;
      if (isStudent && joinedRef.current && !leavingRef.current) {
        liveClassApi.leaveSession(id).catch(console.error);
      }
    };
  }, [id, isStudent]);

  const handleEndOrLeave = async () => {
    setError('');
    leavingRef.current = true;
    try {
      if (isTeacher) {
        if (window.confirm('Are you sure you want to end this class for everyone?')) {
          await liveClassApi.endLiveClass(id);
          navigate('/teacher/dashboard/live');
        } else {
          leavingRef.current = false;
        }
      } else {
        await liveClassApi.leaveSession(id);
        navigate('/student/live');
      }
    } catch (err) {
      leavingRef.current = false;
      setError(err?.response?.data?.message || err?.message || 'Action failed. Please try again.');
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-900 overflow-hidden">
      {}
      <div className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 text-white shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(isTeacher ? '/teacher/dashboard/live' : '/student/live')} className="text-slate-400 hover:text-white transition-colors">
            <FiArrowLeft className="text-2xl" />
          </button>
          <div>
            <h1 className="font-bold">{title || (loading ? 'Loading Room...' : 'Live Classroom')}</h1>
            <span className="text-xs text-red-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> LIVE
            </span>
          </div>
        </div>
        <div>
          <button onClick={handleEndOrLeave} className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors">
            {isTeacher ? 'End Class' : 'Leave Class'}
          </button>
        </div>
      </div>

      {}
      <div className="flex-1 bg-black w-full relative">
        {loading ? (
          <div className="flex h-full items-center justify-center text-slate-400">
            Initializing secure room connection...
          </div>
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center text-rose-300">
            <p className="font-semibold">{error}</p>
            <button
              onClick={() => navigate(isTeacher ? '/teacher/dashboard/live' : '/student/live')}
              className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm font-semibold"
            >
              Return to Live Classes
            </button>
          </div>
        ) : meetingUrl ? (
          <iframe
            src={meetingUrl}
            allow="camera; microphone; fullscreen; display-capture; autoplay"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
            className="w-full h-full border-none"
            title="Live Classroom"
          ></iframe>
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            Meeting URL is not available yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveRoom;
