import React from 'react';

const PlaceholderPage = ({ title }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">This module is part of the Career Guidance System and is currently under development.</p>
    </div>
);

export const CollegeExplorer = () => <PlaceholderPage title="College Explorer" />;
export const Scholarships = () => <PlaceholderPage title="Scholarship Manager" />;
export const InterviewPreparation = () => <PlaceholderPage title="Interview Preparation" />;
export const InternshipTracker = () => <PlaceholderPage title="Internship Tracker" />;
export const SkillGapAnalysis = () => <PlaceholderPage title="Skill Gap Analysis" />;
export const CareerAnalytics = () => <PlaceholderPage title="Career Analytics" />;
export const CareerRoadmap = () => <PlaceholderPage title="Career Roadmap Details" />;
