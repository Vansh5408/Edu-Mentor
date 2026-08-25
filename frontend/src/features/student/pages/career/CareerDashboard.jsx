import React, { useEffect } from 'react';
import { useCareer } from '../../../../context/CareerContext';

const CareerDashboard = () => {
    const { recommendations, roadmaps, fetchRecommendations, fetchRoadmaps, loading } = useCareer();

    useEffect(() => {
        fetchRecommendations();
        fetchRoadmaps();
    }, [fetchRecommendations, fetchRoadmaps]);

    if (loading) return <div className="p-6">Loading Career Data...</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">My Career Dashboard</h1>

            {}
            <section className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold border-b pb-2 mb-4">Top Career Matches</h2>
                {!recommendations || recommendations.recommendations.length === 0 ? (
                    <p className="text-gray-500">Take the Career Assessment to get AI-powered career matches!</p>
                ) : (
                    <div className="grid md:grid-cols-3 gap-4">
                        {recommendations.recommendations.map(rec => (
                            <div key={rec.careerId?._id} className="border p-4 rounded-lg flex flex-col justify-between">
                                <div>
                                    <h3 className="font-bold text-lg text-blue-700">{rec.careerId?.title}</h3>
                                    <p className="text-sm text-gray-500 mb-2">{rec.careerId?.category}</p>
                                    <div className="flex items-center space-x-2 mb-3">
                                        <div className="flex-1 bg-gray-200 h-2 rounded-full overflow-hidden">
                                            <div className="bg-green-500 h-full" style={{ width: `${rec.matchPercentage}%` }}></div>
                                        </div>
                                        <span className="text-xs font-bold">{rec.matchPercentage}%</span>
                                    </div>
                                    <p className="text-xs text-gray-600 line-clamp-3">{rec.rationale}</p>
                                </div>
                                <button className="mt-4 text-blue-600 text-sm font-semibold hover:underline">View Roadmap →</button>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {}
            <section className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold border-b pb-2 mb-4">Active Roadmaps</h2>
                {roadmaps.length === 0 ? (
                    <p className="text-gray-500">No active roadmaps found.</p>
                ) : (
                    <div className="space-y-4">
                        {roadmaps.map(rm => (
                            <div key={rm._id} className="border p-4 rounded-lg flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold">{rm.careerId?.title} Path</h3>
                                    <p className="text-sm text-gray-500">Target Year: {rm.targetYear}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-lg text-purple-600">{rm.overallProgress}% Completed</p>
                                    <p className="text-xs text-gray-400">{rm.milestones.filter(m=>m.isCompleted).length} / {rm.milestones.length} Milestones</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default CareerDashboard;
