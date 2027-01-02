import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { quizApi } from '../services/quizApi';
import { courseApi } from '../../../services/courseApi';
import Input from '../../../components/Input/Input';
import Button from '../../../components/Button/Button';

const QuizBuilder = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseRef: courseId || '',
    board: 'CBSE',
    classLevel: '10',
    subject: 'Mathematics',
    chapter: '',
    difficulty: 'Medium',
    duration: 30,
    passingMarks: 40,
    maximumMarks: 100,
    negativeMarking: false,
    negativeMarksPerQuestion: 0.25,
    isPublished: true,
  });

  useEffect(() => {
    if (courseId) return;
    courseApi.getAllCourses({ includeDrafts: true, limit: 50 })
      .then((res) => {
        const payload = res?.data?.data ?? [];
        const list = Array.isArray(payload) ? payload : payload.courses || [];
        setCourses(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || err?.message || 'Unable to load courses for linking.');
      });
  }, [courseId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const maxMarks = Number(formData.maximumMarks);
    const passMarks = Number(formData.passingMarks);
    if (Number.isNaN(maxMarks) || maxMarks < 1) {
      setError('Maximum marks must be at least 1.');
      return;
    }
    if (Number.isNaN(passMarks) || passMarks < 0 || passMarks > maxMarks) {
      setError('Passing marks must be between 0 and maximum marks.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const payload = {
        ...formData,
        duration: Number(formData.duration),
        maximumMarks: maxMarks,
        passingMarks: passMarks,
        negativeMarksPerQuestion: formData.negativeMarking ? Number(formData.negativeMarksPerQuestion) : 0,
        status: formData.isPublished ? 'Published' : 'Draft',
      };
      if (!payload.courseRef) delete payload.courseRef;

      await quizApi.createQuiz(payload);
      navigate(courseId ? `/teacher/dashboard/courses/${courseId}/quizzes` : '/teacher/dashboard/quizzes');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create quiz.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Quiz Builder</h1>
        <p className="text-slate-500 text-sm mt-1">
          Configure CBSE/ICSE quiz rules, duration, marking scheme, and publishing status.
        </p>
      </div>

      {error && (
        <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <Input
          label="Quiz Title"
          required
          placeholder="e.g., CBSE Class 10 Quadratic Equations Test"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        />

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-slate-700">Description</label>
          <textarea
            rows="3"
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Instructions or syllabus covered in this quiz..."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-700">Board</label>
            <select
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              value={formData.board}
              onChange={(e) => setFormData({ ...formData, board: e.target.value })}
            >
              <option value="CBSE">CBSE</option>
              <option value="ICSE">ICSE</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-700">Class / Grade</label>
            <select
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              value={formData.classLevel}
              onChange={(e) => setFormData({ ...formData, classLevel: e.target.value })}
            >
              {['6', '7', '8', '9', '10', '11', '12'].map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-700">Difficulty</label>
            <select
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              value={formData.difficulty}
              onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Subject"
            required
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          />
          <Input
            label="Chapter / Topic"
            placeholder="e.g., Quadratic Equations"
            value={formData.chapter}
            onChange={(e) => setFormData({ ...formData, chapter: e.target.value })}
          />
        </div>

        {!courseId && courses.length > 0 && (
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-700">Link to Course (optional)</label>
            <select
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
              value={formData.courseRef}
              onChange={(e) => setFormData({ ...formData, courseRef: e.target.value })}
            >
              <option value="">Standalone Quiz (no course)</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>{c.title}</option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Duration (mins)"
            type="number"
            min="5"
            required
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
          />
          <Input
            label="Maximum Marks"
            type="number"
            min="1"
            required
            value={formData.maximumMarks}
            onChange={(e) => setFormData({ ...formData, maximumMarks: e.target.value })}
          />
          <Input
            label="Passing Marks"
            type="number"
            min="0"
            required
            value={formData.passingMarks}
            onChange={(e) => setFormData({ ...formData, passingMarks: e.target.value })}
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.negativeMarking}
              onChange={(e) => setFormData({ ...formData, negativeMarking: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded border-slate-300"
            />
            <span className="text-sm font-medium text-slate-700">Negative Marking</span>
          </label>

          {formData.negativeMarking && (
            <div className="w-40">
              <Input
                label="Penalty / Wrong Q"
                type="number"
                step="0.25"
                min="0"
                value={formData.negativeMarksPerQuestion}
                onChange={(e) => setFormData({ ...formData, negativeMarksPerQuestion: e.target.value })}
              />
            </div>
          )}

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isPublished}
              onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
              className="w-4 h-4 text-emerald-600 rounded border-slate-300"
            />
            <span className="text-sm font-medium text-slate-700">Publish Immediately</span>
          </label>
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
          <Button variant="secondary" type="button" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Create Quiz'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default QuizBuilder;
