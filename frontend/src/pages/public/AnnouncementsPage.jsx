import React, { useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';

const AnnouncementsPage = () => {
  const { announcements, fetchAnnouncements, loading } = useCMS();

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  if (loading) return <div className="text-center py-20">Loading Announcements...</div>;

  return (
    <div className="container mx-auto px-4 py-16 max-w-5xl">
      <h1 className="text-4xl font-bold mb-12 text-center">Platform Announcements</h1>
      <div className="grid grid-cols-1 gap-6">
        {announcements.map((announcement) => (
          <div key={announcement._id} className={`border rounded-lg p-6 shadow-sm ${announcement.priority === 'urgent' ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white'}`}>
            <div className="flex justify-between items-start mb-4">
                <h3 className="text-2xl font-bold">{announcement.title}</h3>
                <span className="text-sm text-gray-500">{new Date(announcement.startDate).toLocaleDateString()}</span>
            </div>
            <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: announcement.content }}></div>
          </div>
        ))}
        {announcements.length === 0 && (
          <p className="text-center text-gray-500">No announcements at this time.</p>
        )}
      </div>
    </div>
  );
};

export default AnnouncementsPage;
