import React, { useState, useEffect } from 'react';
import { Outlet, useParams, Link } from 'react-router-dom';
import { FiChevronLeft, FiPlayCircle } from 'react-icons/fi';
import apiClient from '../../../services/apiClient';
import LoadingState from '../components/LoadingState';

const LearningLayout = () => {
  const { courseId } = useParams();
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchCurriculum = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await apiClient.get(`/courses/${courseId}/chapters`);
        const rawChapters = res?.data?.data;
        if (active) setChapters(Array.isArray(rawChapters) ? rawChapters : []);
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.message || err?.message || 'Unable to load course curriculum.');
          setChapters([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchCurriculum();
    return () => { active = false; };
  }, [courseId]);

  if (loading) return <LoadingState message="Loading course curriculum..." />;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {}
      <aside className="w-80 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-gray-200">
          <Link to={`/student/course/${courseId}`} className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors">
            <FiChevronLeft /> Back to Course
          </Link>
          <h2 className="text-lg font-bold text-gray-900 mt-4">Course Content</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto scrollbar-hide p-4 space-y-4">
          {error ? (
            <p className="text-rose-600 text-sm">{error}</p>
          ) : chapters.length === 0 ? (
            <p className="text-gray-500 text-sm">No curriculum found.</p>
          ) : (
            chapters.map((chap, idx) => (
              <div key={chap._id} className="space-y-2">
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <span className="text-gray-400">Chapter {idx + 1}:</span> {chap.title}
                </h3>
                {chap.topics?.length > 0 ? (
                  <div className="pl-4 space-y-2 border-l-2 border-gray-100 ml-2">
                    {chap.topics.map(topic => (
                      <div key={topic._id}>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{topic.title}</p>
                        {}
                        <Link to={`/student/course/${courseId}/learn/${topic._id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors text-sm text-gray-700">
                          <FiPlayCircle className="text-blue-500 flex-shrink-0" />
                          <span className="truncate flex-1">Placeholder Lesson</span>
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="pl-6 text-xs text-gray-400 italic">No topics.</p>
                )}
              </div>
            ))
          )}
        </div>
      </aside>

      {}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default LearningLayout;
