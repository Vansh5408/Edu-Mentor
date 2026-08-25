import React, { useEffect, useState } from 'react';
import { useTeacherAI } from '../../../context/TeacherAIContext';

const SmartGradingCenter = () => {
    const { pendingEvaluations, fetchPendingEvaluations, approveEvaluation } = useTeacherAI();
    const [selectedEval, setSelectedEval] = useState(null);
    const [finalScore, setFinalScore] = useState('');
    const [teacherFeedback, setTeacherFeedback] = useState('');

    useEffect(() => {
        fetchPendingEvaluations();
    }, [fetchPendingEvaluations]);

    useEffect(() => {
        if (pendingEvaluations.length > 0 && !selectedEval) {
            handleSelect(pendingEvaluations[0]);
        }
    }, [pendingEvaluations, selectedEval]);

    const handleSelect = (evaluation) => {
        setSelectedEval(evaluation);
        setFinalScore(evaluation.aiSuggestedScore);
        setTeacherFeedback("Good effort. Reviewed and approved."); // Mocking a generated draft
    };

    const handleApprove = async () => {
        if (!selectedEval) return;
        await approveEvaluation(selectedEval._id, finalScore, teacherFeedback);
        setSelectedEval(null);
        alert('Evaluation Approved & Finalized!');
    };

    if (pendingEvaluations.length === 0) {
        return <div className="p-10 text-center text-gray-500 mt-20">The Smart Grading queue is empty!</div>;
    }

    return (
        <div className="flex h-[calc(100vh-64px)] bg-gray-50">
            {/* Sidebar Queue */}
            <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
                <div className="p-4 border-b border-gray-100 bg-gray-50 sticky top-0">
                    <h2 className="font-bold text-gray-800">Pending Review ({pendingEvaluations.length})</h2>
                </div>
                <div className="divide-y divide-gray-100">
                    {pendingEvaluations.map(ev => (
                        <div 
                            key={ev._id} 
                            onClick={() => handleSelect(ev)}
                            className={`p-4 cursor-pointer transition ${selectedEval?._id === ev._id ? 'bg-indigo-50 border-l-4 border-indigo-600' : 'hover:bg-gray-50 border-l-4 border-transparent'}`}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-semibold text-gray-800 text-sm">Student {ev.studentId.substring(0,5)}</span>
                                <span className="text-indigo-600 font-black text-sm">{ev.aiSuggestedScore} pts</span>
                            </div>
                            <p className="text-xs text-gray-500 truncate">{ev.aiExplanation}</p>
                        </div>
                    ))}
                </div>
            </div>

            {}
            {selectedEval && (
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-4xl mx-auto space-y-6">
                        
                        {}
                        <div className="flex justify-between items-end mb-6">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Review Evaluation</h1>
                                <p className="text-gray-500">Assignment ID: {selectedEval.assignmentId}</p>
                            </div>
                            <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg font-bold border border-blue-100 text-sm">
                                Human-in-the-Loop Required
                            </div>
                        </div>

                        {}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h2 className="font-bold text-gray-800 mb-4 flex items-center">
                                <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
                                AI Rationale & Breakdown
                            </h2>
                            <p className="text-gray-600 mb-6 bg-gray-50 p-4 rounded-lg italic">"{selectedEval.aiExplanation}"</p>
                            
                            <div className="space-y-4">
                                {selectedEval.criteriaScores.map((c, i) => (
                                    <div key={i} className="flex justify-between items-center border-b border-gray-50 pb-4">
                                        <div className="flex-1 pr-6">
                                            <h3 className="font-bold text-gray-800 text-sm mb-1">{c.criteriaName}</h3>
                                            <p className="text-xs text-gray-500">{c.aiFeedback}</p>
                                        </div>
                                        <div className="w-16 text-right font-black text-lg text-gray-700">{c.score}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 border-l-4 border-l-green-500">
                            <h2 className="font-bold text-gray-800 mb-4">Teacher Override & Approval</h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div className="md:col-span-1">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Final Score</label>
                                    <input 
                                        type="number" 
                                        value={finalScore}
                                        onChange={(e) => setFinalScore(e.target.value)}
                                        className="w-full text-3xl font-black text-indigo-600 border border-gray-300 rounded-lg p-3 text-center focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                    />
                                </div>
                                <div className="md:col-span-3">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Final Feedback (Visible to Student)</label>
                                    <textarea 
                                        rows="4"
                                        value={teacherFeedback}
                                        onChange={(e) => setTeacherFeedback(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                    ></textarea>
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end space-x-4">
                                <button className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-bold hover:bg-gray-50 transition">Request Re-Evaluation</button>
                                <button onClick={handleApprove} className="px-6 py-2 bg-green-600 text-white rounded-lg font-bold shadow hover:bg-green-700 transition flex items-center">
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                    Approve & Finalize Grade
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default SmartGradingCenter;
