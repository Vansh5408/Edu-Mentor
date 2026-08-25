import React from 'react';

const PlaceholderPage = ({ title, description }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <div className="inline-block p-4 bg-indigo-50 text-indigo-500 rounded-full mb-6">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">{description}</p>
    </div>
);

export const CustomerSuccessDashboard = () => <PlaceholderPage title="Customer Success Overview" description="View Institution Health Scores, churn risks, and SLA compliance metrics." />;
export const KnowledgeBase = () => <PlaceholderPage title="Help Center & Knowledge Base" description="Search articles, FAQs, and guides to solve your issues instantly." />;
export const FeedbackCenter = () => <PlaceholderPage title="Feedback & CSAT" description="Submit feature requests and rate your support experience." />;
