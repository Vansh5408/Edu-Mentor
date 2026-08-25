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
  const videoRef = useRef(null);

  useEffect(() => {
    loadContent();
    return () => {
      if (fileUrl) URL.revokeObjectURL(fileUrl);
    };
  }, [contentId]);

  const loadContent = async () => {
    try {
      setLoading(true);
      const metadata = await indexedDBService.getContentMeta(contentId);
      if (!metadata) {
        throw new Error('Content metadata not found');
      }
      setMeta(metadata);

      const blob = await indexedDBService.getFile(contentId);
      if (blob) {
        const url = URL.createObjectURL(blob);
        setFileUrl(url);
      }
      
      
      await offlineService.trackOfflineActivity('ContentOpened', {
        courseId: metadata.courseId,
        lessonId: metadata.lessonId
      });
      
    } catch (err) {
      console.error(err);
      setError('Failed to load offline content.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async () => {
    if (meta) {
       await indexedDBService.addToSyncQueue('LessonProgress', {
         courseId: meta.courseId,
         lessonId: meta.lessonId,
         completed: true,
         watchTime: videoRef.current ? videoRef.current.currentTime : 0
       });
       
       if (navigator.onLine) {
         offlineService.syncWithServer();
       }
       alert('Lesson marked as completed (will sync when online).');
       navigate('/offline/library');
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
            className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg transition-colors font-medium"
          >
            <FiCheckCircle /> Mark Complete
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
            <iframe src={fileUrl} className="w-full h-[600px] border-0" title="PDF Viewer" />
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
