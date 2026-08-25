import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizApi } from '../services/quizApi';
import { useQuiz } from '../contexts/QuizContext';
import Button from '../../../components/Button/Button';

const QuizLandingPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { startAttempt, attempt } = useQuiz();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await quizApi.getQuizById(quizId);
        setQuiz(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [quizId]);

  const handleStart = async () => {
    setStarting(true);
    try {
      await startAttempt(quizId);
      navigate(`/student/quiz/${quizId}/attempt`);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to start quiz');
    } finally {
      setStarting(false);
    }
  };

  if (loading) return <div className="p-8">Loading quiz instructions...</div>;
  if (!quiz) return <div className="p-8">Quiz not found</div>;

  return (
    <div className="max-w-3xl mx-auto p-8 mt-12 bg-white rounded-2xl shadow border border-gray-100">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">{quiz.title}</h1>
      <p className="text-gray-600 mb-8">{quiz.description}</p>
      
      <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl mb-8">
        <h3 className="font-bold text-blue-900 mb-4">Quiz Rules & Instructions</h3>
        <ul className="list-disc list-inside space-y-2 text-sm text-blue-800">
          <li><strong>Duration:</strong> {quiz.duration} minutes. The timer will not stop once started.</li>
          <li><strong>Total Marks:</strong> {quiz.maximumMarks}</li>
          <li><strong>Passing Marks:</strong> {quiz.passingMarks}</li>
          {quiz.negativeMarking && (
            <li><strong>Negative Marking:</strong> {quiz.negativeMarksPerQuestion} marks deducted for every wrong answer.</li>
          )}
          <li>Do not refresh the page during the exam. Progress is auto-saved.</li>
        </ul>
      </div>

      <div className="flex justify-end gap-4">
        <Button variant="secondary" onClick={() => navigate(-1)}>Go Back</Button>
        <Button onClick={handleStart} disabled={starting}>
          {starting ? 'Initializing Exam Engine...' : 'Start Assessment Now'}
        </Button>
      </div>
    </div>
  );
};

export default QuizLandingPage;
