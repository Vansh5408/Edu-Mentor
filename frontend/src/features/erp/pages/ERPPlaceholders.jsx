import React from 'react';

const PlaceholderPage = ({ title }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">This module is part of the School ERP System and is currently under development.</p>
    </div>
);

export const Timetable = () => <PlaceholderPage title="Class Timetable" />;
export const SchoolCalendar = () => <PlaceholderPage title="School Calendar" />;
export const LeaveManagement = () => <PlaceholderPage title="Leave Management" />;
export const ParentMeetings = () => <PlaceholderPage title="Parent-Teacher Meetings" />;
export const AcademicRecords = () => <PlaceholderPage title="Academic Records" />;
export const BehaviorRecords = () => <PlaceholderPage title="Behavior & Discipline" />;
export const Announcements = () => <PlaceholderPage title="School Notice Board" />;
