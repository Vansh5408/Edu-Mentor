import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { quizApi } from '../services/quizApi';
import Button from '../../../components/Button/Button';

const TeacherQuizDashboard = () => {
  const { courseId } = useParams();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const res = await quizApi.getCourseQuizzes(courseId);
        setQuizzes(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, [courseId]);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Quizzes</h1>
          <p className="text-gray-500">Create and monitor assessments for this course.</p>
        </div>
        <Link to={`/teacher/dashboard/courses/${courseId}/quizzes/new`}>
          <Button>Create New Quiz</Button>
        </Link>
      </div>

      {loading ? (
        <p>Loading quizzes...</p>
      ) : quizzes.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500 mb-4">No quizzes created yet.</p>
          <Link to={`/teacher/dashboard/courses/${courseId}/quizzes/new`}>
            <Button variant="secondary">Create Your First Quiz</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {quizzes.map(quiz => (
            <div key={quiz._id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-gray-900">{quiz.title}</h3>
                <p className="text-sm text-gray-500">Status: {quiz.status} | {quiz.duration} mins | {quiz.maximumMarks} marks</p>
              </div>
              <div className="flex gap-2">
                {}
                <Button variant="secondary">Edit Quiz</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeacherQuizDashboard;
