import React from 'react';

const PlaceholderPage = ({ title, description }) => (
    <div className="p-6 max-w-4xl mx-auto text-center mt-20">
        <div className="inline-block p-4 bg-yellow-50 text-yellow-500 rounded-full mb-6">
            <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3.005 3.005 0 013.75-2.906z"></path></svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{title}</h1>
        <p className="text-gray-500">{description}</p>
    </div>
);

export const Leaderboard = () => <PlaceholderPage title="Global & Class Leaderboards" description="Compete with your peers and see who has the highest XP this week." />;
export const ChallengeCenter = () => <PlaceholderPage title="Daily & Weekly Challenges" description="Complete specific tasks like 'Score 100% on 3 Quizzes' to earn massive XP and Coins." />;
export const RewardMarketplace = () => <PlaceholderPage title="Reward Marketplace" description="Spend your hard-earned EduCoins on Profile Themes, Avatar Frames, and streak freezes." />;
