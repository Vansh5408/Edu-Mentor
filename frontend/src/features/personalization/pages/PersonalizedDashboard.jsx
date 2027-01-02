import React, { useEffect, useState } from 'react';
import { usePersonalization } from '../../../context/PersonalizationContext';
import { useNavigate } from 'react-router-dom';

const PersonalizedDashboard = () => {
    const {
        profile,
        recommendations,
        gaps,
        loading,
        error,
        fetchProfile,
        fetchRecommendations,
        fetchGaps,
        simulateAssessment,
    } = usePersonalization();
    const navigate = useNavigate();

    const [simSubject, setSimSubject] = useState('Mathematics');
    const [simTopic, setSimTopic] = useState('Calculus');
    const [simScore, setSimScore] = useState('40');
    const [simFeedback, setSimFeedback] = useState({ type: '', text: '' });
    const [initialLoadDone, setInitialLoadDone] = useState(false);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                await Promise.all([fetchProfile(), fetchRecommendations(), fetchGaps()]);
            } finally {
                if (active) setInitialLoadDone(true);
            }
        };
        load();
        return () => { active = false; };
    }, [fetchProfile, fetchRecommendations, fetchGaps]);

    const handleSimulate = async () => {
        const parsedScore = parseInt(simScore, 10);
        if (!Number.isFinite(parsedScore) || parsedScore < 0 || parsedScore > 100) {
            setSimFeedback({ type: 'error', text: 'Please enter a valid simulated score between 0 and 100.' });
            return;
        }
        setSimFeedback({ type: '', text: '' });
        try {
            await simulateAssessment(simSubject.trim(), simTopic.trim(), parsedScore);
            setSimFeedback({ type: 'success', text: 'Assessment processed and learner profile updated.' });
        } catch (err) {
            setSimFeedback({
                type: 'error',
                text: err?.response?.data?.message || err?.message || 'Failed to run assessment simulation.',
            });
        }
    };

    if (!initialLoadDone || (loading && !profile)) {
        return <div className="p-6 text-center">Loading AI Insights...</div>;
    }

    if (!profile) {
        return (
            <div className="p-6 max-w-xl mx-auto text-center space-y-3">
                <p className="font-semibold text-gray-800">Unable to load personalization profile.</p>
                {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
        );
    }

    const safeGaps = Array.isArray(gaps) ? gaps : [];
    const safeRecs = Array.isArray(recommendations) ? recommendations : [];

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Your Learning Journey</h1>
                    <p className="text-gray-500 mt-1">AI-Powered personalized insights and recommendations.</p>
                </div>
                <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-bold border border-indigo-100 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"></path></svg>
                    Adaptive Difficulty: {profile.globalDifficultyModifier === 1.0 ? 'Normal' : profile.globalDifficultyModifier > 1 ? 'Hard' : 'Easy'}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {}
                <div className="lg:col-span-2 space-y-8">
                    
                    {}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                <span className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center mr-3">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                </span>
                                Action Required: Knowledge Gaps
                            </h2>
                            <button onClick={() => navigate('/personalization/gaps')} className="text-sm font-semibold text-blue-600 hover:text-blue-800">View All Report</button>
                        </div>
                        
                        {safeGaps.length === 0 ? (
                            <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm font-medium">
                                No critical knowledge gaps detected! You're on track.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {safeGaps.map(gap => (
                                    <div key={gap._id} className="flex justify-between items-center p-4 border border-red-100 bg-red-50 rounded-xl">
                                        <div>
                                            <span className="text-xs font-bold text-red-500 uppercase">{gap.subject}</span>
                                            <h3 className="font-bold text-gray-800">{gap.topic}</h3>
                                            <p className="text-xs text-gray-500 mt-1">Detected via {gap.identifiedFrom} • Score: {gap.confidenceScore}%</p>
                                        </div>
                                        <button className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow hover:bg-red-700 transition">
                                            Remedy Now
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-3">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            </span>
                            Smart Recommendations
                        </h2>
                        
                        {safeRecs.length === 0 ? (
                            <p className="text-gray-500 text-sm">AI engine is gathering data to provide recommendations...</p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {safeRecs.map(rec => (
                                    <div key={rec._id} className="border border-gray-100 p-4 rounded-xl hover:shadow-md transition">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded">{rec.itemType}</span>
                                            <span className="text-xs text-gray-400">{rec.confidenceScore}% Match</span>
                                        </div>
                                        <h3 className="font-bold text-gray-900 mb-2">Review Resource</h3>
                                        
                                        {}
                                        <div className="bg-gray-50 p-3 rounded-lg text-xs text-gray-600 border border-gray-100">
                                            <strong className="text-indigo-600 block mb-1">Why this?</strong>
                                            {rec.explanation}
                                        </div>
                                        
                                        <button className="w-full mt-4 bg-gray-900 text-white py-2 rounded-lg text-sm font-semibold hover:bg-gray-800">
                                            View Material
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                
                {}
                <div className="space-y-8">
                    
                    {}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                        <h2 className="font-bold text-gray-800 mb-4">Learner Profile</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs text-gray-500 font-semibold uppercase">Learning Speed</label>
                                <div className="font-bold text-gray-900">{profile.learningSpeed}</div>
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 font-semibold uppercase">Preferred Style</label>
                                <div className="font-bold text-gray-900">{profile.preferredLearningStyle}</div>
                            </div>
                            <button onClick={() => navigate('/personalization/skills')} className="w-full mt-2 bg-blue-50 text-blue-700 border border-blue-100 py-2 rounded-lg text-sm font-semibold hover:bg-blue-100">
                                View Full Skill Matrix
                            </button>
                        </div>
                    </div>

                    {}
                    <div className="bg-gray-900 rounded-2xl shadow-sm p-6 text-white">
                        <h2 className="font-bold text-xl mb-2 flex items-center">
                            <svg className="w-5 h-5 mr-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
                            AI Pipeline Simulator
                        </h2>
                        <p className="text-xs text-gray-400 mb-6">Inject synthetic performance data to trigger the Learning Intelligence Engine.</p>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Subject</label>
                                <input type="text" value={simSubject} onChange={e => setSimSubject(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-green-500" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Topic</label>
                                <input type="text" value={simTopic} onChange={e => setSimTopic(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-green-500" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Simulated Score (0-100)</label>
                                <input type="number" min="0" max="100" value={simScore} onChange={e => setSimScore(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-green-500" />
                                <p className="text-[10px] text-gray-500 mt-1">Hint: Set &lt; 60 to trigger a Knowledge Gap and spawn a Recommendation.</p>
                            </div>
                            {simFeedback.text && (
                                <p className={`text-xs font-medium ${simFeedback.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                                    {simFeedback.text}
                                </p>
                            )}
                            
                            <button type="button" onClick={handleSimulate} disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded mt-2 disabled:opacity-50 transition">
                                {loading ? 'Running...' : 'Fire Event & Run ML Pipeline'}
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PersonalizedDashboard;
