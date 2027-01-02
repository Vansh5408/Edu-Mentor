import React, { useEffect, useState } from 'react';
import { usePersonalization } from '../../../context/PersonalizationContext';

const formatDate = (value) => {
    if (!value) return 'N/A';
    const dt = new Date(value);
    return Number.isNaN(dt.getTime()) ? 'N/A' : dt.toLocaleDateString();
};

const SkillAnalysis = () => {
    const { profile, loading, error, fetchProfile } = usePersonalization();
    const [initialized, setInitialized] = useState(false);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                await fetchProfile();
            } finally {
                if (active) setInitialized(true);
            }
        };
        load();
        return () => { active = false; };
    }, [fetchProfile]);

    if (!initialized || (loading && !profile)) {
        return <div className="p-6 text-center">Loading Skill Matrix...</div>;
    }

    if (!profile) {
        return (
            <div className="p-6 max-w-xl mx-auto text-center space-y-2">
                <p className="font-semibold text-gray-800">Unable to load skill analysis.</p>
                {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
        );
    }

    const skills = Array.isArray(profile.skillProficiency) ? profile.skillProficiency : [];

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Skill Analysis</h1>
                <p className="text-gray-500 mt-1">AI-tracked mastery across all subjects and topics.</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                {skills.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                        No skill data available yet. Complete some assessments!
                    </div>
                ) : (
                    <div className="space-y-6">
                        {skills.map((skill, idx) => {
                            const clampedScore = Math.min(100, Math.max(0, Number(skill.masteryScore) || 0));
                            return (
                            <div key={idx} className="flex flex-col">
                                <div className="flex justify-between items-end mb-2">
                                    <div>
                                        <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{skill.subject}</span>
                                        <h3 className="font-bold text-gray-800 text-lg">{skill.topic}</h3>
                                    </div>
                                    <span className="font-black text-xl" style={{ color: clampedScore > 80 ? '#10B981' : clampedScore > 50 ? '#F59E0B' : '#EF4444' }}>
                                        {Math.round(clampedScore)}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden relative">
                                    <div 
                                        className="h-4 rounded-full transition-all duration-1000"
                                        style={{ 
                                            width: `${clampedScore}%`,
                                            backgroundColor: clampedScore > 80 ? '#10B981' : clampedScore > 50 ? '#F59E0B' : '#EF4444'
                                        }}
                                    ></div>
                                </div>
                                <div className="text-xs text-gray-400 mt-1 text-right">Last assessed: {formatDate(skill.lastAssessed)}</div>
                            </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SkillAnalysis;
