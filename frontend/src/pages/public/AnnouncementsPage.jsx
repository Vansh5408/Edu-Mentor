import React, { useEffect } from 'react';
import { FiBell } from 'react-icons/fi';
import { useCMS } from '../../context/CMSContext';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import SectionHeading from '../../components/home/SectionHeading';

const stripHtml = (value) => {
  if (typeof value !== 'string') return '';
  return value.replace(/<[^>]*>/g, '').trim();
};

const AnnouncementsPage = () => {
  const { announcements = [], fetchAnnouncements, loading } = useCMS() || {};

  useEffect(() => {
    if (fetchAnnouncements) fetchAnnouncements();
  }, [fetchAnnouncements]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Updates"
            title="Platform Announcements"
            subtitle="Latest exam schedules, new chapters, and platform releases."
          />

          {loading ? (
            <div className="text-center py-12 text-slate-500">Loading announcements...</div>
          ) : announcements.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <FiBell className="mx-auto text-4xl text-slate-300 mb-3" />
              <h3 className="text-lg font-bold text-slate-900 mb-1">All caught up!</h3>
              <p className="text-sm text-slate-500">No new announcements at this time.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {announcements.map((announcement) => (
                <article
                  key={announcement._id}
                  className={`border rounded-2xl p-6 shadow-sm ${
                    announcement.priority === 'urgent'
                      ? 'border-red-300 bg-red-50'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                    <h3 className="text-xl font-bold text-slate-900">{announcement.title}</h3>
                    {announcement.startDate && (
                      <span className="text-xs font-medium text-slate-500">
                        {new Date(announcement.startDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">
                    {stripHtml(announcement.content)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AnnouncementsPage;
