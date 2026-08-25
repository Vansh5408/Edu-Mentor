import React, { useEffect, useState } from 'react';
import { useOffline } from '../../context/OfflineContext';
import { indexedDBService } from '../../services/indexedDB';
import { FiTrash2, FiHardDrive, FiDownloadCloud } from 'react-icons/fi';
import StorageIndicator from '../../components/Offline/StorageIndicator';

const DownloadsManager = () => {
  const { downloads, downloadProgress, deleteDownload } = useOffline();
  const [itemsMeta, setItemsMeta] = useState({});

  useEffect(() => {
    loadMetaData();
  }, [downloads]);

  const loadMetaData = async () => {
    const meta = {};
    for (const d of downloads) {
      const data = await indexedDBService.getContentMeta(d.contentId);
      if (data) meta[d.contentId] = data;
    }
    setItemsMeta(meta);
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FiDownloadCloud /> Downloads Manager
        </h1>
        <p className="text-gray-500 mt-1">Manage your downloaded content and storage.</p>
      </div>

      <StorageIndicator />

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-100 font-semibold text-gray-700 flex items-center gap-2">
          <FiHardDrive /> Downloaded Files
        </div>
        
        {downloads.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No downloads yet.
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {downloads.map(item => {
              const meta = itemsMeta[item.contentId];
              return (
                <li key={item.contentId} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {meta?.lesson?.title || 'Unknown Lesson'}
                    </h4>
                    <div className="flex items-center gap-3 text-sm mt-1">
                      <span className="text-gray-500">
                        {meta?.course?.title || 'Unknown Course'}
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className="text-gray-500 bg-gray-100 px-2 py-0.5 rounded text-xs font-medium">
                        {meta?.contentType || 'File'}
                      </span>
                      {meta?.size && (
                        <>
                          <span className="text-gray-300">•</span>
                          <span className="text-gray-500">{formatBytes(meta.size)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    {item.status === 'downloading' ? (
                      <div className="text-sm font-medium text-blue-600 flex items-center gap-2">
                        <div className="w-24 h-2 bg-blue-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500" style={{ width: `${downloadProgress[item.contentId] || 0}%`}}></div>
                        </div>
                        {downloadProgress[item.contentId] || 0}%
                      </div>
                    ) : (
                      <button 
                        onClick={() => deleteDownload(item.contentId)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete download"
                      >
                        <FiTrash2 />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default DownloadsManager;
