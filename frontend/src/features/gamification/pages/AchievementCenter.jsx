import React, { useEffect } from 'react';
import { useGamification } from '../../../context/GamificationContext';

const AchievementCenter = () => {
    const { badges, fetchBadges, error } = useGamification();

    useEffect(() => {
        fetchBadges();
    }, [fetchBadges]);

    const safeBadges = Array.isArray(badges) ? badges : [];

    const formatDate = (value) => {
        if (!value) return '—';
        const d = new Date(value);
        return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-black text-gray-900 mb-4">Achievement Center</h1>
                <p className="text-gray-500 text-lg">Unlock badges by maintaining streaks, acing quizzes, and helping the community.</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium">
                    {error}
                </div>
            )}

            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Earned Badges ({safeBadges.length})</h2>
                
                {safeBadges.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                        </div>
                        <p className="text-gray-500 text-lg">You haven't earned any badges yet. Keep learning!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                        {safeBadges.map((achievement, idx) => (
                            <div key={achievement._id || idx} className="flex flex-col items-center text-center group cursor-pointer">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-300 to-yellow-500 p-1 shadow-lg transform group-hover:scale-110 transition duration-300 mb-3 relative">
                                    <div className="w-full h-full bg-white rounded-full flex items-center justify-center overflow-hidden border-4 border-white">
                                        {achievement.badgeId?.imageUrl ? (
                                            <img src={achievement.badgeId.imageUrl} alt={achievement.badgeId?.name || 'Badge'} />
                                        ) : (
                                            <span className="text-3xl">🏆</span>
                                        )}
                                    </div>
                                    {achievement.badgeId?.rarity === 'Legendary' && (
                                        <div className="absolute -bottom-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white">LEGENDARY</div>
                                    )}
                                </div>
                                <h3 className="font-bold text-gray-800 text-sm leading-tight">{achievement.badgeId?.name || 'Unknown Badge'}</h3>
                                <p className="text-xs text-gray-400 mt-1">{formatDate(achievement.unlockedAt)}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AchievementCenter;
