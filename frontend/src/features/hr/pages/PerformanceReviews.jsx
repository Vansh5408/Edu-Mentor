import React, { useEffect, useState } from 'react';
import { useHR } from '../../../context/HRContext';

const PerformanceReviews = () => {
    const { reviews, fetchReviews, analyzeBurnout, loading, error } = useHR();
    const [targetUserId, setTargetUserId] = useState('');
    const [insightResult, setInsightResult] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [actionError, setActionError] = useState('');

    const safeReviews = Array.isArray(reviews) ? reviews : [];
    const recommendations = Array.isArray(insightResult?.aiRecommendations) ? insightResult.aiRecommendations : [];

    useEffect(() => {
        fetchReviews();
    }, [fetchReviews]);

    const handleRunAIInsight = async (e) => {
        e.preventDefault();
        const id = targetUserId.trim();
        if (!id) return;
        setActionError('');
        setAnalyzing(true);
        try {
            const res = await analyzeBurnout(id);
            setInsightResult(res || null);
        } catch (err) {
            setActionError(err?.response?.data?.message || err?.message || 'Failed to analyze burnout risk.');
        } finally {
            setAnalyzing(false);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Performance & Well-being</h1>
                    <p className="text-gray-500 mt-1 text-sm">Manage reviews and analyze teacher burnout risks</p>
                </div>
            </div>

            {(actionError || error) && (
                <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                    {actionError || error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* AI Insights Tool */}
                <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl shadow-sm p-6 text-white self-start">
                    <div className="flex items-center space-x-3 mb-4">
                        <div className="bg-indigo-500/30 p-2 rounded-lg">
                            <svg className="w-6 h-6 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        </div>
                        <h2 className="font-bold text-lg">AI Burnout Detector</h2>
                    </div>
                    <p className="text-sm text-indigo-200 mb-6">Enter a Teacher ID to analyze their workload, class hours, and student count to generate an advisory risk score.</p>
                    
                    <form onSubmit={handleRunAIInsight} className="space-y-4">
                        <input 
                            type="text" 
                            required
                            placeholder="Teacher User ID"
                            value={targetUserId}
                            onChange={e => setTargetUserId(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                        <button type="submit" disabled={analyzing || loading} className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-60 font-bold py-3 rounded-lg text-sm transition shadow-lg shadow-indigo-500/20">
                            {analyzing ? 'Analyzing...' : 'Run Analysis'}
                        </button>
                    </form>

                    {insightResult && (
                        <div className="mt-6 p-4 bg-slate-800 rounded-xl border border-slate-700 animate-fade-in">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-semibold text-slate-300">Risk Score</span>
                                <span className={`font-bold ${Number(insightResult.burnoutRiskScore) > 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                                    {insightResult.burnoutRiskScore ?? '—'}/100
                                </span>
                            </div>
                            <div className="space-y-2 mt-4">
                                {recommendations.map((rec, i) => (
                                    <div key={i} className="text-xs text-indigo-200 bg-indigo-900/30 p-2 rounded">
                                        • {rec}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Review History */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-5 border-b border-gray-100">
                        <h2 className="font-bold text-gray-800">Recent Performance Reviews</h2>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {loading && safeReviews.length === 0 ? (
                            <div className="p-10 text-center text-gray-400">Loading reviews...</div>
                        ) : safeReviews.length === 0 ? (
                            <div className="p-10 text-center text-gray-400">No reviews found.</div>
                        ) : (
                            safeReviews.map((rev, idx) => (
                                <div key={rev._id || idx} className="p-5 hover:bg-gray-50 transition">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="font-bold text-gray-900">{rev.employeeId?.firstName} {rev.employeeId?.lastName}</h3>
                                            <p className="text-xs text-gray-500">Period: {rev.reviewPeriod || '—'} • Type: {rev.reviewType || '—'}</p>
                                        </div>
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                                            rev.reviewType === 'AI Insight' ? 'bg-indigo-100 text-indigo-700' : 'bg-blue-100 text-blue-700'
                                        }`}>
                                            {rev.reviewType || 'Review'}
                                        </span>
                                    </div>
                                    
                                    {rev.reviewType === 'AI Insight' ? (
                                        <p className="text-sm text-gray-600 mt-2">Burnout Risk Score: <span className="font-bold">{rev.burnoutRiskScore ?? '—'}</span></p>
                                    ) : (
                                        <div className="flex space-x-4 mt-3">
                                            <div className="text-xs">
                                                <span className="text-gray-500">Overall Score:</span>
                                                <span className="font-bold ml-1 text-gray-900">{rev.overallScore ?? '—'}/5</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PerformanceReviews;
