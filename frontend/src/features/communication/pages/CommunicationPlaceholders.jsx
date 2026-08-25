import React from 'react';

const PlaceholderPage = ({ title, description }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <div className="inline-block p-4 bg-blue-50 text-blue-600 rounded-full mb-6">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"></path></svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">{description}</p>
    </div>
);

export const Whiteboard = () => <PlaceholderPage title="Collaborative Whiteboard" description="Real-time synchronized canvas for drawing, shapes, and text during virtual classes." />;
export const ClassRecordings = () => <PlaceholderPage title="Class Recordings Archive" description="Browse, search, and playback past virtual classroom sessions." />;
export const ModerationDashboard = () => <PlaceholderPage title="Communication Moderation" description="Review flagged messages and manage chat permissions for the institute." />;
