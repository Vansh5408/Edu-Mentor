import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { indexedDBService } from '../../services/indexedDB';
import { offlineService } from '../../services/offlineService';
import { FiArrowLeft, FiPlayCircle, FiCheckCircle } from 'react-icons/fi';

const OfflineCoursePlayer = () => {
  const { contentId } = useParams();
  const navigate = useNavigate();
  const [meta, setMeta] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState('');
  const [completing, setCompleting] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    let active = true;
    let objectUrl = null;

    const loadContent = async () => {
      try {
        setLoading(true);
        setError(null);
        setActionError('');
        setMeta(null);
        setFileUrl(null);

        const metadata = await indexedDBService.getContentMeta(contentId);
        if (!active) return;
        if (!metadata) {
          throw new Error('Content metadata not found');
        }
        setMeta(metadata);

        const blob = await indexedDBService.getFile(contentId);
        if (!active) return;
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setFileUrl(objectUrl);
        }

        await offlineService.trackOfflineActivity('ContentOpened', {
          courseId: metadata.courseId,
          lessonId: metadata.lessonId,
        });
      } catch (err) {
        if (!active) return;
        console.error(err);
        setError('Failed to load offline content.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadContent();
    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [contentId]);

  const handleMarkComplete = async () => {
    if (!meta || completing) return;
    setCompleting(true);
    setActionError('');
    try {
      await indexedDBService.addToSyncQueue('LessonProgress', {
        courseId: meta.courseId,
        lessonId: meta.lessonId,
        completed: true,
        watchTime: videoRef.current ? videoRef.current.currentTime : 0,
      });

      if (navigator.onLine) {
        await offlineService.syncWithServer();
      }
      alert('Lesson marked as completed (will sync when online).');
      navigate('/offline/library');
    } catch (err) {
      console.error('Failed to mark lesson complete:', err);
      setActionError(err?.message || 'Failed to save lesson progress offline.');
    } finally {
      setCompleting(false);
    }
  };

  if (loading) return <div className="p-8 text-center"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div></div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
      <button 
        onClick={() => navigate('/offline/library')}
        className="flex items-center gap-2 text-gray-600 hover:text-primary transition-colors font-medium"
      >
        <FiArrowLeft /> Back to Library
      </button>

      {actionError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {actionError}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full uppercase tracking-wider">
                {meta?.contentType}
              </span>
              <span className="text-sm font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                OFFLINE MODE
              </span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{meta?.lesson?.title || 'Lesson Title'}</h1>
          </div>
          <button 
            onClick={handleMarkComplete}
            disabled={completing}
            className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg transition-colors font-medium disabled:opacity-50"
          >
            <FiCheckCircle /> {completing ? 'Saving...' : 'Mark Complete'}
          </button>
        </div>

        <div className="bg-black/5 aspect-video w-full flex items-center justify-center">
          {meta?.contentType === 'Video' && fileUrl ? (
            <video 
              ref={videoRef}
              src={fileUrl} 
              controls 
              className="w-full h-full object-contain bg-black"
              controlsList="nodownload"
            />
          ) : meta?.contentType === 'PDF' && fileUrl ? (
            <div className="w-full flex flex-col">
              <iframe src={fileUrl} className="w-full h-[600px] border-0" title="PDF Viewer" />
              <div className="p-2 text-center text-xs text-gray-500 bg-gray-50 border-t">
                If your browser does not display embedded PDFs,{' '}
                <a href={fileUrl} download={meta?.lesson?.title || 'lesson.pdf'} className="text-blue-600 underline">
                  download the file
                </a>.
              </div>
            </div>
          ) : (
             <div className="text-center text-gray-500 p-12">
               <FiPlayCircle className="text-6xl mx-auto mb-4 opacity-20" />
               <p>Unsupported content type for offline player, or file missing.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OfflineCoursePlayer;
