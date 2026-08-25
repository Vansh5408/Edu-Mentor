import React, { useEffect, useState } from 'react';
import { useExam } from '../../../../context/ExamContext';
import QuestionEditor from '../../../../components/exam/QuestionEditor';

const QuestionBankPage = () => {
  const { questions, fetchQuestions, loading, generateAIQuestions } = useExam();
  const [showEditor, setShowEditor] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleAIGenerate = async () => {
    setAiGenerating(true);
    try {
      await generateAIQuestions({
        subject: 'Mathematics',
        topic: 'Calculus',
        bloomLevel: 'applying',
        count: 5,
        difficulty: 'medium',
        questionType: 'multiple_choice'
      });
    } catch (err) {
      console.error(err);
    } finally {
      setAiGenerating(false);
    }
  };

  if (showEditor) {
    return <QuestionEditor onCancel={() => setShowEditor(false)} />;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Question Bank</h1>
        <div className="space-x-4">
          <button 
            onClick={handleAIGenerate}
            disabled={aiGenerating}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
          >
            {aiGenerating ? 'Generating...' : '✨ Generate AI Questions'}
          </button>
          <button 
            onClick={() => setShowEditor(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            + Create Question
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading questions...</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Topic</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Difficulty</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {questions.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-4 text-center text-gray-500">No questions found. Generate some!</td></tr>
              ) : (
                questions.map(q => (
                  <tr key={q._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{q.metadata?.topic}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{q.type}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {q.metadata?.difficulty}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{q.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default QuestionBankPage;
