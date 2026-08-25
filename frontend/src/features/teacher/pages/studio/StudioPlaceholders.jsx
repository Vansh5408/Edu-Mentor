import React from 'react';

const PlaceholderPage = ({ title }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">This module is part of the Content Studio and is currently under development.</p>
    </div>
);

export const CourseBuilder = () => <PlaceholderPage title="Course Builder" />;
export const MediaLibrary = () => <PlaceholderPage title="Media Library" />;
export const TemplateManager = () => <PlaceholderPage title="Template Manager" />;
export const VersionHistory = () => <PlaceholderPage title="Version History" />;
export const ReviewDashboard = () => <PlaceholderPage title="Review Dashboard" />;
export const PublishingQueue = () => <PlaceholderPage title="Publishing Queue" />;
export const ReusableLibrary = () => <PlaceholderPage title="Reusable Block Library" />;
