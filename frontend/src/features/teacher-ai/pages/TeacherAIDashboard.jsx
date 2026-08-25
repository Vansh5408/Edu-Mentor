import React, { useEffect, useState } from 'react';
import { useTeacherAI } from '../../../context/TeacherAIContext';
import { useNavigate } from 'react-router-dom';

const TeacherAIDashboard = () => {
    const { pendingEvaluations, fetchPendingEvaluations, evaluateSubmission } = useTeacherAI();
    const navigate = useNavigate();
    const [isSimulating, setIsSimulating] = useState(false);

    useEffect(() => {
        fetchPendingEvaluations();
    }, [fetchPendingEvaluations]);

    const handleSimulateSubmission = async () => {
        setIsSimulating(true);
        try {
            
            await evaluateSubmission(
                '64a1b2c3d4e5f60001000001', 
                '64a1b2c3d4e5f60001000002', 
                '64a1b2c3d4e5f60001000003', 
                'This is a sample student essay about the industrial revolution...'
            );
            alert('Student submission sent to AI for evaluation!');
        } catch (err) {
            console.error(err);
        } finally {
            setIsSimulating(false);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">AI Teaching Assistant</h1>
                    <p className="text-gray-500 mt-1">Automate grading, generate feedback, and discover class insights.</p>
                </div>
                <button 
                    onClick={handleSimulateSubmission}
                    disabled={isSimulating}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold shadow-md transition disabled:opacity-50"
                >
                    {isSimulating ? 'AI Processing...' : '+ Simulate Student Submission'}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between">
                    <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-lg flex items-center justify-center mb-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <div>
                        <h3 className="text-gray-500 font-semibold text-sm">Pending Approvals</h3>
                        <div className="text-4xl font-black text-gray-900 mt-1">{pendingEvaluations.length}</div>
                        <p className="text-xs text-yellow-600 mt-2 font-medium">Requires your review</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col justify-between">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <div>
                        <h3 className="text-gray-500 font-semibold text-sm">Auto-Graded This Week</h3>
                        <div className="text-4xl font-black text-gray-900 mt-1">142</div>
                        <p className="text-xs text-green-600 mt-2 font-medium">~12 hours saved</p>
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
                
                {pendingEvaluations.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">
                        No pending evaluations. You're all caught up!
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100">
                        {pendingEvaluations.map(evaluation => (
                            <div key={evaluation._id} className="p-6 hover:bg-gray-50 transition flex justify-between items-center">
                                <div>
                                    <div className="flex items-center space-x-3 mb-1">
                                        <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-0.5 rounded uppercase">Pending</span>
                                        <span className="text-sm font-semibold text-gray-500">Assignment ID: {evaluation.assignmentId.substring(0,8)}</span>
                                    </div>
                                    <h3 className="font-bold text-gray-900">Student Submission ({evaluation.studentId.substring(0,8)})</h3>
                                    <p className="text-sm text-gray-500 mt-1 truncate max-w-lg">AI Explanation: {evaluation.aiExplanation}</p>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs text-gray-500 font-semibold uppercase">AI Score</div>
                                    <div className="text-2xl font-black text-indigo-600">{evaluation.aiSuggestedScore}/100</div>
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
