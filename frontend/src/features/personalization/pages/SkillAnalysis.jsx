import React, { useEffect } from 'react';
import { usePersonalization } from '../../../context/PersonalizationContext';

const SkillAnalysis = () => {
    const { profile, fetchProfile } = usePersonalization();

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    if (!profile) return <div className="p-6 text-center">Loading Skill Matrix...</div>;

    const skills = profile.skillProficiency || [];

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
                        {skills.map((skill, idx) => (
                            <div key={idx} className="flex flex-col">
                                <div className="flex justify-between items-end mb-2">
                                    <div>
                                        <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{skill.subject}</span>
                                        <h3 className="font-bold text-gray-800 text-lg">{skill.topic}</h3>
                                    </div>
                                    <span className="font-black text-xl" style={{ color: skill.masteryScore > 80 ? '#10B981' : skill.masteryScore > 50 ? '#F59E0B' : '#EF4444' }}>
                                        {Math.round(skill.masteryScore)}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden relative">
                                    <div 
                                        className="h-4 rounded-full transition-all duration-1000"
                                        style={{ 
                                            width: `${skill.masteryScore}%`,
                                            backgroundColor: skill.masteryScore > 80 ? '#10B981' : skill.masteryScore > 50 ? '#F59E0B' : '#EF4444'
                                        }}
                                    ></div>
                                </div>
                                <div className="text-xs text-gray-400 mt-1 text-right">Last assessed: {new Date(skill.lastAssessed).toLocaleDateString()}</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SkillAnalysis;
