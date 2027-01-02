import React, { useEffect, useState } from 'react';
import { useTeacherAI } from '../../../context/TeacherAIContext';
import { useNavigate } from 'react-router-dom';

const formatId = (value, len = 8) => {
    if (!value) return 'N/A';
    if (typeof value === 'object') {
        const inner = value._id || value.id || '';
        return inner ? String(inner).slice(0, len) : 'N/A';
    }
    return String(value).slice(0, len);
};

const TeacherAIDashboard = () => {
    const { pendingEvaluations, fetchPendingEvaluations, evaluateSubmission, error } = useTeacherAI();
    const navigate = useNavigate();
    const [showEvalForm, setShowEvalForm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', text: '' });
    const [evalForm, setEvalForm] = useState({
        studentId: '',
        assignmentId: '',
        rubricId: '',
        submissionText: '',
    });

    useEffect(() => {
        fetchPendingEvaluations();
    }, [fetchPendingEvaluations]);

    const safePending = Array.isArray(pendingEvaluations) ? pendingEvaluations : [];

    const handleSubmitEvaluation = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setFeedback({ type: '', text: '' });
        try {
            await evaluateSubmission(
                evalForm.studentId.trim(),
                evalForm.assignmentId.trim(),
                evalForm.rubricId.trim(),
                evalForm.submissionText.trim()
            );
            setEvalForm({ studentId: '', assignmentId: '', rubricId: '', submissionText: '' });
            setShowEvalForm(false);
            setFeedback({ type: 'success', text: 'Submission sent to AI for evaluation.' });
        } catch (err) {
            setFeedback({
                type: 'error',
                text: err?.response?.data?.message || err?.message || 'Failed to queue submission for AI grading.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div className="flex flex-wrap justify-between items-end gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">AI Teaching Assistant</h1>
                    <p className="text-gray-500 mt-1">Automate grading, generate feedback, and discover class insights.</p>
                </div>
                <button 
                    type="button"
                    onClick={() => setShowEvalForm((prev) => !prev)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold shadow-md transition"
                >
                    {showEvalForm ? 'Cancel' : '+ Evaluate Submission'}
                </button>
            </div>

            {(feedback.text || error) && (
                <div className={`px-4 py-3 rounded-xl text-sm font-medium border ${
                    feedback.type === 'success'
                        ? 'bg-green-50 border-green-200 text-green-700'
                        : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                    {feedback.text || error}
                </div>
            )}

            {showEvalForm && (
                <form onSubmit={handleSubmitEvaluation} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
                    <h2 className="font-bold text-gray-800">Queue Student Submission for AI Grading</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input
                            type="text"
                            required
                            placeholder="Student ID"
                            value={evalForm.studentId}
                            onChange={(e) => setEvalForm({ ...evalForm, studentId: e.target.value })}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        />
                        <input
                            type="text"
                            required
                            placeholder="Assignment ID"
                            value={evalForm.assignmentId}
                            onChange={(e) => setEvalForm({ ...evalForm, assignmentId: e.target.value })}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        />
                        <input
                            type="text"
                            required
                            placeholder="Rubric ID"
                            value={evalForm.rubricId}
                            onChange={(e) => setEvalForm({ ...evalForm, rubricId: e.target.value })}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        />
                    </div>
                    <textarea
                        rows="4"
                        required
                        placeholder="Paste student submission text..."
                        value={evalForm.submissionText}
                        onChange={(e) => setEvalForm({ ...evalForm, submissionText: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm"
                    />
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-bold disabled:opacity-50"
                    >
                        {isSubmitting ? 'AI Processing...' : 'Submit for Evaluation'}
                    </button>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between">
                    <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-lg flex items-center justify-center mb-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <div>
                        <h3 className="text-gray-500 font-semibold text-sm">Pending Approvals</h3>
                        <div className="text-4xl font-black text-gray-900 mt-1">{safePending.length}</div>
                        <p className="text-xs text-yellow-600 mt-2 font-medium">Requires your review</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <div>
                        <h3 className="text-gray-500 font-semibold text-sm">Auto-Graded This Week</h3>
                        <div className="text-4xl font-black text-gray-900 mt-1">—</div>
                        <p className="text-xs text-gray-500 mt-2 font-medium">Summary metric unavailable</p>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl shadow-lg p-6 text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
                    <div>
                        <h3 className="font-bold text-lg mb-2">Configure Rubrics</h3>
                        <p className="text-indigo-100 text-sm mb-4">Teach the AI exactly how you want assignments graded by setting weighted criteria.</p>
                    </div>
                    <button onClick={() => navigate('/ai-teacher/rubrics')} className="bg-white text-indigo-700 w-full py-2 rounded-lg font-bold text-sm hover:bg-gray-50 transition">
                        Manage Rubrics
                    </button>
                </div>
            </div>

            {}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h2 className="font-bold text-gray-800">Smart Grading Queue</h2>
                    <button onClick={() => navigate('/ai-teacher/grading')} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">Open Grading Center &rarr;</button>
                </div>
                
                {safePending.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">
                        No pending evaluations. You're all caught up!
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {safePending.map(evaluation => (
                            <div key={evaluation._id} className="p-6 hover:bg-gray-50 transition flex justify-between items-center">
                                <div>
                                    <div className="flex items-center space-x-3 mb-1">
                                        <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-0.5 rounded uppercase">Pending</span>
                                        <span className="text-sm font-semibold text-gray-500">Assignment ID: {formatId(evaluation.assignmentId)}</span>
                                    </div>
                                    <h3 className="font-bold text-gray-900">Student Submission ({formatId(evaluation.studentId)})</h3>
                                    <p className="text-sm text-gray-500 mt-1 truncate max-w-lg">AI Explanation: {evaluation.aiExplanation || 'Pending rationale'}</p>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs text-gray-500 font-semibold uppercase">AI Score</div>
                                    <div className="text-2xl font-black text-indigo-600">{evaluation.aiSuggestedScore ?? 0}/100</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TeacherAIDashboard;
