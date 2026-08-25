import React from 'react';

const PlaceholderPage = ({ title, description }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <div className="inline-block p-4 bg-indigo-50 text-indigo-500 rounded-full mb-6">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">{description}</p>
    </div>
);

export const EmployeeDirectory = () => <PlaceholderPage title="Employee Directory" description="Searchable grid of all staff, teachers, and administrators across the organization." />;
export const TeacherManagement = () => <PlaceholderPage title="Teacher Workload Management" description="Assign classes, view schedules, and balance student loads." />;
export const TrainingCenter = () => <PlaceholderPage title="Training & Development" description="Assign workshops, track skill matrices, and monitor compliance training." />;
export const RecruitmentDashboard = () => <PlaceholderPage title="Recruitment Pipeline" description="Track job openings, review applications, and manage interview workflows." />;
