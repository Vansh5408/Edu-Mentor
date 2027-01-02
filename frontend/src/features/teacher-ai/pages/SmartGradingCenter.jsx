import React, { useEffect, useState, useCallback } from 'react';
import { useTeacherAI } from '../../../context/TeacherAIContext';

const formatId = (value, len = 8) => {
    if (!value) return 'N/A';
    if (typeof value === 'object') {
        const inner = value._id || value.id || '';
        return inner ? String(inner).slice(0, len) : 'N/A';
    }
    return String(value).slice(0, len);
};

const SmartGradingCenter = () => {
    const { pendingEvaluations, fetchPendingEvaluations, approveEvaluation, loading, error } = useTeacherAI();
    const [selectedEval, setSelectedEval] = useState(null);
    const [finalScore, setFinalScore] = useState('');
    const [teacherFeedback, setTeacherFeedback] = useState('');
    const [saving, setSaving] = useState(false);
    const [feedbackMsg, setFeedbackMsg] = useState({ type: '', text: '' });

    const safePending = Array.isArray(pendingEvaluations) ? pendingEvaluations : [];

    const handleSelect = useCallback((evaluation) => {
        setSelectedEval(evaluation);
        setFinalScore(evaluation?.aiSuggestedScore ?? '');
        setTeacherFeedback('');
        setFeedbackMsg({ type: '', text: '' });
    }, []);

    useEffect(() => {
        fetchPendingEvaluations();
    }, [fetchPendingEvaluations]);

    useEffect(() => {
        if (safePending.length > 0 && !selectedEval) {
            handleSelect(safePending[0]);
        }
    }, [safePending, selectedEval, handleSelect]);

    const handleApprove = async () => {
        if (!selectedEval) return;
        const numericScore = Number(finalScore);
        if (finalScore === '' || !Number.isFinite(numericScore)) {
            setFeedbackMsg({ type: 'error', text: 'Please enter a valid numeric final score.' });
            return;
        }
        setSaving(true);
        setFeedbackMsg({ type: '', text: '' });
        try {
            await approveEvaluation(selectedEval._id, numericScore, teacherFeedback);
            setSelectedEval(null);
            setFeedbackMsg({ type: 'success', text: 'Evaluation approved and finalized.' });
        } catch (err) {
            setFeedbackMsg({
                type: 'error',
                text: err?.response?.data?.message || err?.message || 'Failed to approve evaluation.',
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading && safePending.length === 0) {
        return <div className="p-10 text-center text-gray-500 mt-20">Loading Smart Grading queue...</div>;
    }

    if (safePending.length === 0) {
        return (
            <div className="p-10 text-center text-gray-500 mt-20">
                {error ? `Unable to load grading queue: ${error}` : 'The Smart Grading queue is empty!'}
            </div>
        );
    }

    const criteriaScores = Array.isArray(selectedEval?.criteriaScores) ? selectedEval.criteriaScores : [];

    return (
        <div className="flex h-[calc(100vh-64px)] bg-gray-50">
            {/* Sidebar Queue */}
            <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
                <div className="p-4 border-b border-gray-100 bg-gray-50 sticky top-0">
                    <h2 className="font-bold text-gray-800">Pending Review ({safePending.length})</h2>
                </div>
                <div className="divide-y divide-gray-100">
                    {safePending.map(ev => (
                        <div 
                            key={ev._id} 
                            onClick={() => handleSelect(ev)}
                            className={`p-4 cursor-pointer transition ${selectedEval?._id === ev._id ? 'bg-indigo-50 border-l-4 border-indigo-600' : 'hover:bg-gray-50 border-l-4 border-transparent'}`}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-semibold text-gray-800 text-sm">Student {formatId(ev.studentId, 5)}</span>
                                <span className="text-indigo-600 font-black text-sm">{ev.aiSuggestedScore ?? 0} pts</span>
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
                        {feedbackMsg.text && (
                            <div className={`px-4 py-3 rounded-lg text-sm font-medium border ${
                                feedbackMsg.type === 'success'
                                    ? 'bg-green-50 border-green-200 text-green-700'
                                    : 'bg-red-50 border-red-200 text-red-700'
                            }`}>
                                {feedbackMsg.text}
                            </div>
                        )}
                        
                        {}
                        <div className="flex justify-between items-end mb-6">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Review Evaluation</h1>
                                <p className="text-gray-500">Assignment ID: {formatId(selectedEval.assignmentId, 24)}</p>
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
                            <p className="text-gray-600 mb-6 bg-gray-50 p-4 rounded-lg italic">"{selectedEval.aiExplanation || 'No rationale provided.'}"</p>
                            
                            <div className="space-y-4">
                                {criteriaScores.length === 0 ? (
                                    <p className="text-sm text-gray-500">No rubric criteria breakdown available.</p>
                                ) : (
                                    criteriaScores.map((c, i) => (
                                        <div key={i} className="flex justify-between items-center border-b border-gray-50 pb-4">
                                            <div className="flex-1 pr-6">
                                                <h3 className="font-bold text-gray-800 text-sm mb-1">{c.criteriaName}</h3>
                                                <p className="text-xs text-gray-500">{c.aiFeedback}</p>
                                            </div>
                                            <div className="w-16 text-right font-black text-lg text-gray-700">{c.score}</div>
                                        </div>
                                    ))
                                )}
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
                                        placeholder="Enter feedback for the student before approving..."
                                        onChange={(e) => setTeacherFeedback(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                    ></textarea>
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end space-x-4">
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={handleApprove}
                                    className="px-6 py-2 bg-green-600 text-white rounded-lg font-bold shadow hover:bg-green-700 disabled:opacity-50 transition flex items-center"
                                >
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                    {saving ? 'Finalizing...' : 'Approve & Finalize Grade'}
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
