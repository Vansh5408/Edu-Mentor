import React, { useState } from 'react';
import { useCareer } from '../../../../context/CareerContext';

const CareerAssessment = () => {
    const { submitAssessment } = useCareer();
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            
            const payload = {
                scores: {
                    logicalReasoning: 85,
                    communication: 90,
                    creativity: 75,
                    mathematics: 88,
                    science: 92,
                    technologyInterest: 95,
                    leadership: 70,
                    problemSolving: 85
                },
                learningPreferences: 'visual'
            };
            const rec = await submitAssessment(payload);
            setResult(rec);
        } catch (err) {
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    if (result) {
        return (
            <div className="p-6 max-w-4xl mx-auto text-center">
                <div className="bg-green-50 text-green-800 p-6 rounded-lg mb-6">
                    <h2 className="text-2xl font-bold">Assessment Completed!</h2>
                    <p>Our AI has analyzed your strengths and generated personalized career matches.</p>
                </div>
                <a href="/student/career/dashboard" className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Go to Dashboard</a>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold mb-2">Career Aptitude Test</h1>
            <p className="text-gray-600 mb-6">Answer a series of questions to help us evaluate your logical reasoning, communication, and technical inclinations. This usually takes 15 minutes.</p>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow">
                <div className="mb-8 p-4 bg-gray-50 border rounded text-center text-gray-500">
                    [ Interactive Quiz UI goes here ]
                    <br/><br/>
                    For demonstration purposes, clicking submit will send a mocked high-score aptitude profile to the AI engine.
                </div>
                <button 
                    type="submit" 
                    disabled={submitting}
                    className="w-full bg-purple-600 text-white py-3 rounded-lg font-bold hover:bg-purple-700 disabled:opacity-50"
                >
                    {submitting ? 'Analyzing Responses...' : 'Submit Assessment & Generate Matches'}
                </button>
            </form>
        </div>
    );
};

export default CareerAssessment;
