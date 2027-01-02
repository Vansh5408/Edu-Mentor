import React from 'react';
import { useOffline } from '../../context/OfflineContext';
import { FiDownload, FiCheck, FiX, FiLoader } from 'react-icons/fi';

const DownloadButton = ({ contentId }) => {
  const { downloads, downloadProgress, downloadContent, deleteDownload } = useOffline();

  const safeDownloads = Array.isArray(downloads) ? downloads : [];
  const downloadState = safeDownloads.find(d => d.contentId === contentId);
  const progress = downloadProgress?.[contentId];

  const handleDownload = async () => {
    try {
      await downloadContent([contentId]);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteDownload(contentId);
    } catch (error) {
      console.error(error);
    }
  };

  if (downloadState?.status === 'downloading') {
    return (
      <button className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-600 rounded-lg" disabled>
        <FiLoader className="animate-spin" />
        {progress || 0}%
      </button>
    );
  }

  if (downloadState?.status === 'completed') {
    return (
      <button 
        onClick={handleDelete}
        className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 hover:bg-red-100 hover:text-red-600 rounded-lg transition-colors group"
        title="Remove download"
      >
        <span className="group-hover:hidden flex items-center gap-2"><FiCheck /> Downloaded</span>
        <span className="hidden group-hover:flex items-center gap-2"><FiX /> Remove</span>
      </button>
    );
  }

  return (
    <button 
      onClick={handleDownload}
      className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg transition-colors"
    >
      <FiDownload /> Download
    </button>
  );
};

export default DownloadButton;
