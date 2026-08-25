import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiDownload, FiCheckCircle } from 'react-icons/fi';
import apiClient from '../../../services/apiClient';
import VideoPlayer from '../components/VideoPlayer';
import LoadingState from '../components/LoadingState';
import Button from '../../../components/Button/Button';

const LessonDetailPage = () => {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const res = await apiClient.get(`/lessons/${lessonId}`);
        setLesson(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (lessonId && lessonId !== 'placeholder') {
      fetchLesson();
    } else {
      
      setLesson({
        _id: '123',
        title: 'Introduction to the Course',
        description: 'Welcome to the first lesson! Here we will cover the basics.',
        videoRef: { videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
        notesRef: { pdfUrl: '#', title: 'Chapter 1 Notes', fileSize: '2.1 MB' }
      });
      setLoading(false);
    }
  }, [lessonId]);

  const handleProgressUpdate = async (data) => {
    if(lessonId === 'placeholder') return;
    try {
      await apiClient.post(`/progress/history/lesson/${lessonId}`, data);
    } catch (error) {
      console.error('Failed to update progress', error);
    }
  };

  const handleMarkComplete = async () => {
    if(lessonId === 'placeholder') return alert('Completed mock lesson!');
    setMarking(true);
    try {
      await apiClient.post(`/progress/lesson/${lessonId}`, { courseId });
      alert('Lesson marked as complete!');
      
    } catch (error) {
      alert('Failed to mark complete');
    } finally {
      setMarking(false);
    }
  };

  if (loading) return <LoadingState message="Loading lesson content..." />;
  if (!lesson) return <div className="p-8">Lesson not found.</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto pb-20">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">{lesson.title}</h1>
      
      <div className="mb-8">
        <VideoPlayer 
          video={lesson.videoRef} 
          lessonId={lesson._id} 
          onProgressUpdate={handleProgressUpdate} 
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">Overview</h2>
          <p className="text-gray-600 leading-relaxed whitespace-pre-line">
            {lesson.description || 'No description provided.'}
          </p>
          
          <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
            <Button variant="secondary" onClick={() => navigate(-1)}>Previous</Button>
            <Button onClick={handleMarkComplete} disabled={marking} className="flex items-center gap-2">
              <FiCheckCircle /> {marking ? 'Marking...' : 'Mark as Complete & Continue'}
            </Button>
          </div>
        </div>
        
        <div>
          <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl">
            <h3 className="font-bold text-blue-900 mb-4">Study Materials</h3>
            {lesson.notesRef ? (
              <a 
                href={lesson.notesRef.pdfUrl} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm hover:shadow transition-shadow border border-blue-100 group"
              >
                <div>
                  <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {lesson.notesRef.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{lesson.notesRef.fileSize || 'PDF Document'}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <FiDownload />
                </div>
              </a>
            ) : (
              <p className="text-sm text-gray-500 italic">No study materials attached to this lesson.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonDetailPage;
