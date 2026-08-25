import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { quizApi } from '../services/quizApi';
import Button from '../../../components/Button/Button';

const QuizResultPage = () => {
  const { quizId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await quizApi.getQuizResult(quizId);
        setResult(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [quizId]);

  if (loading) return <div className="p-8 flex justify-center mt-20">Analyzing your performance...</div>;
  if (!result) return <div className="p-8 text-center mt-20">Result not found. It might still be processing.</div>;

  return (
    <div className="max-w-4xl mx-auto p-8 mt-12 bg-white rounded-2xl shadow-sm border border-gray-100">
      
      <div className="text-center mb-10 border-b pb-10">
        <div className={`inline-flex items-center justify-center w-32 h-32 rounded-full border-8 mb-6 ${result.passed ? 'border-green-500 text-green-600' : 'border-red-500 text-red-600'}`}>
          <span className="text-4xl font-black">{Math.round(result.percentage)}%</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {result.passed ? 'Congratulations, You Passed!' : 'You Did Not Pass'}
        </h1>
        <p className="text-gray-500">
          You scored {result.marks} out of {result.maximumMarks} marks.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <div className="bg-gray-50 p-4 rounded-xl text-center">
          <p className="text-sm text-gray-500 font-medium mb-1">Accuracy</p>
          <p className="text-xl font-bold text-gray-900">{Math.round(result.accuracy)}%</p>
        </div>
        <div className="bg-green-50 p-4 rounded-xl text-center">
          <p className="text-sm text-green-600 font-medium mb-1">Correct</p>
          <p className="text-xl font-bold text-green-700">{result.correctAnswers}</p>
        </div>
        <div className="bg-red-50 p-4 rounded-xl text-center">
          <p className="text-sm text-red-600 font-medium mb-1">Wrong</p>
          <p className="text-xl font-bold text-red-700">{result.wrongAnswers}</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-xl text-center">
          <p className="text-sm text-gray-500 font-medium mb-1">Time Taken</p>
          <p className="text-xl font-bold text-gray-900">{Math.floor(result.timeTaken / 60)}m {result.timeTaken % 60}s</p>
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <Link to="/student/dashboard">
          <Button variant="secondary">Back to Dashboard</Button>
        </Link>
        <Button disabled>Review Answers (Coming Soon)</Button>
      </div>
    </div>
  );
};

export default QuizResultPage;
