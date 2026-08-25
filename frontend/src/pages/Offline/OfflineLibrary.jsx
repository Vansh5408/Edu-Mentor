import React, { useEffect, useState } from 'react';
import { useOffline } from '../../context/OfflineContext';
import { indexedDBService } from '../../services/indexedDB';
import { FiBookOpen, FiPlayCircle, FiFileText } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { ConnectionStatus } from '../../components/Offline/SyncStatus';

const OfflineLibrary = () => {
  const { downloads } = useOffline();
  const [contentList, setContentList] = useState([]);

  useEffect(() => {
    loadContent();
  }, [downloads]);

  const loadContent = async () => {
    
    const completed = downloads.filter(d => d.status === 'completed');
    const items = await Promise.all(
      completed.map(async (d) => {
        return await indexedDBService.getContentMeta(d.contentId);
      })
    );
    setContentList(items.filter(Boolean));
  };

  const getIcon = (type) => {
    switch (type) {
      case 'Video': return <FiPlayCircle className="text-blue-500" />;
      case 'PDF': return <FiFileText className="text-red-500" />;
      default: return <FiBookOpen className="text-gray-500" />;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Offline Library</h1>
          <p className="text-gray-500 mt-1">Access your downloaded courses without internet</p>
        </div>
        <ConnectionStatus />
      </div>

      {contentList.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-100">
          <FiBookOpen className="mx-auto text-6xl text-gray-300 mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">Your library is empty</h2>
          <p className="text-gray-500 mt-2">Download lessons and courses to view them offline.</p>
          <Link to="/courses" className="mt-6 inline-block bg-primary text-white px-6 py-2.5 rounded-lg hover:bg-primary-dark transition-colors">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contentList.map((item) => (
            <div key={item.contentId} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    {getIcon(item.contentType)}
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full">
                    {item.contentType}
                  </span>
                </div>
                
                <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                  {item.lesson?.title || 'Downloaded Lesson'}
                </h3>
                <p className="text-sm text-gray-500 line-clamp-1">
                  Course: {item.course?.title || 'Unknown Course'}
                </p>
                
                <div className="mt-6">
                  <Link 
                    to={`/offline/player/${item.contentId}`}
                    className="block w-full text-center px-4 py-2 bg-gray-50 hover:bg-primary/10 text-primary font-medium rounded-lg transition-colors"
                  >
                    Start Learning
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OfflineLibrary;
