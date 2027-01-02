import React, { useEffect, useState } from 'react';
import { useGamification } from '../../../context/GamificationContext';
import { useNavigate } from 'react-router-dom';

const GamificationDashboard = () => {
    const { profile, streak, fetchProfile, simulateXPEvent, error } = useGamification();
    const navigate = useNavigate();
    const [feedback, setFeedback] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handleMockQuiz = async () => {
        setFeedback({ type: '', text: '' });
        try {
            await simulateXPEvent('QUIZ_COMPLETE');
            setFeedback({ type: 'success', text: 'You completed a quiz and earned XP!' });
        } catch (err) {
            setFeedback({
                type: 'error',
                text: err.response?.data?.message || err.message || 'Failed to record quiz XP event.',
            });
        }
    };

    if (error && !profile) {
        return <div className="p-6 text-center text-red-600">{error}</div>;
    }

    if (!profile) return <div className="p-6 text-center">Loading Gamification Profile...</div>;

    const level = Math.max(1, Number(profile.level ?? profile.currentLevel ?? 1) || 1);
    const totalXP = Math.max(0, Number(profile.totalXP ?? 0) || 0);
    const coins = profile.coins ?? profile.rewardPoints ?? 0;
    const activeStreak = streak ?? profile.streaks ?? {};
    const xpToNextLevel = (level * 10) ** 2;
    const currentLevelBaseXP = ((level - 1) * 10) ** 2;
    const range = xpToNextLevel - currentLevelBaseXP;
    const progressPercent = range > 0 ? Math.min(100, Math.max(0, ((totalXP - currentLevelBaseXP) / range) * 100)) : 0;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            {feedback.text && (
                <div className={`px-4 py-3 rounded-xl text-sm font-medium border ${feedback.type === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
                    {feedback.text}
                </div>
            )}
            
            {}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {}
                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-lg flex flex-col items-center justify-center relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
                    <span className="text-indigo-200 font-bold uppercase tracking-widest text-sm mb-2">Current Level</span>
                    <div className="text-6xl font-black mb-4">{level}</div>
                    
                    <div className="w-full bg-black bg-opacity-30 rounded-full h-3 mb-2 overflow-hidden">
                        <div className="bg-white h-3 rounded-full transition-all duration-1000 ease-out" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                    <div className="w-full flex justify-between text-xs text-indigo-100 font-medium">
                        <span>{totalXP} XP</span>
                        <span>{xpToNextLevel} XP</span>
                    </div>
                </div>

                {}
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col items-center justify-center">
                    <div className="w-20 h-20 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-1.245-1.156-2.008a7.024 7.024 0 01-.192-1.489z" clipRule="evenodd"></path></svg>
                    </div>
                    <span className="text-gray-500 font-bold uppercase tracking-wider text-sm mb-1">Learning Streak</span>
                    <div className="text-4xl font-black text-gray-800">{activeStreak?.currentStreak || 0} Days</div>
                    <span className="text-sm text-gray-400 mt-2">Longest: {activeStreak?.longestStreak || 0} Days</span>
                </div>

                {}
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col items-center justify-center">
                    <div className="w-20 h-20 bg-yellow-100 text-yellow-500 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 20 20"><path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"></path></svg>
                    </div>
                    <span className="text-gray-500 font-bold uppercase tracking-wider text-sm mb-1">EduCoins</span>
                    <div className="text-4xl font-black text-gray-800">{coins}</div>
                    <button onClick={() => navigate('/gamification/rewards')} className="mt-4 text-sm font-bold text-blue-600 hover:text-blue-800">
                        Visit Marketplace &rarr;
                    </button>
                </div>
            </div>

            {import.meta.env.DEV && (
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                    <h2 className="text-xl font-bold text-gray-800 mb-6">Earn XP (Simulation)</h2>
                    <div className="flex space-x-4">
                        <button onClick={handleMockQuiz} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-blue-700 transition transform hover:-translate-y-1">
                            Simulate Quiz Completion (+50 XP)
                        </button>
                        <button onClick={() => navigate('/gamification/achievements')} className="bg-gray-100 text-gray-800 px-6 py-3 rounded-xl font-bold hover:bg-gray-200 transition">
                            View Badges
                        </button>
                    </div>
                </div>
            )}
            {!import.meta.env.DEV && (
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                    <button onClick={() => navigate('/gamification/achievements')} className="bg-gray-100 text-gray-800 px-6 py-3 rounded-xl font-bold hover:bg-gray-200 transition">
                        View Badges
                    </button>
                </div>
            )}
        </div>
    );
};

export default GamificationDashboard;
