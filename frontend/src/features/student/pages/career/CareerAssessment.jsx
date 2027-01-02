import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCareer } from '../../../../context/CareerContext';

const SKILL_FIELDS = [
    { key: 'logicalReasoning', label: 'Logical Reasoning' },
    { key: 'communication', label: 'Communication' },
    { key: 'creativity', label: 'Creativity' },
    { key: 'mathematics', label: 'Mathematics' },
    { key: 'science', label: 'Science' },
    { key: 'technologyInterest', label: 'Technology Interest' },
    { key: 'leadership', label: 'Leadership' },
    { key: 'problemSolving', label: 'Problem Solving' },
];

const INITIAL_SCORES = SKILL_FIELDS.reduce((acc, field) => {
    acc[field.key] = 50;
    return acc;
}, {});

const CareerAssessment = () => {
    const { submitAssessment } = useCareer();
    const [scores, setScores] = useState(INITIAL_SCORES);
    const [learningPreferences, setLearningPreferences] = useState('visual');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const rec = await submitAssessment({
                scores,
                learningPreferences,
            });
            setResult(rec);
        } catch (err) {
            setError(err?.response?.data?.message || err?.message || 'Failed to submit assessment.');
        } finally {
            setSubmitting(false);
        }
    };

    if (result) {
        return (
            <div className="p-6 max-w-4xl mx-auto text-center">
                <div className="bg-green-50 text-green-800 p-6 rounded-lg mb-6">
                    <h2 className="text-2xl font-bold">Assessment Completed!</h2>
                    <p>Your self-assessment has been analyzed to generate personalized career matches.</p>
                </div>
                <Link to="/student/career/dashboard" className="inline-block px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                    Go to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold mb-2">Career Aptitude Self-Assessment</h1>
            <p className="text-gray-600 mb-6">
                Rate your current comfort and interest level (0–100) across each aptitude area to generate personalized career recommendations.
            </p>

            {error && (
                <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {SKILL_FIELDS.map(({ key, label }) => (
                        <div key={key}>
                            <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
                                <label htmlFor={`score-${key}`}>{label}</label>
                                <span className="text-purple-700">{scores[key]}</span>
                            </div>
                            <input
                                id={`score-${key}`}
                                type="range"
                                min="0"
                                max="100"
                                value={scores[key]}
                                onChange={(e) => setScores((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                                className="w-full accent-purple-600"
                            />
                        </div>
                    ))}
                </div>

                <div>
                    <label htmlFor="learning-pref" className="block text-sm font-semibold text-gray-700 mb-1">
                        Preferred Learning Style
                    </label>
                    <select
                        id="learning-pref"
                        value={learningPreferences}
                        onChange={(e) => setLearningPreferences(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-2.5 bg-white"
                    >
                        <option value="visual">Visual</option>
                        <option value="auditory">Auditory</option>
                        <option value="reading">Reading / Writing</option>
                        <option value="kinesthetic">Hands-on / Kinesthetic</option>
                    </select>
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
