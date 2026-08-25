import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { quizApi } from '../services/quizApi';
import Input from '../../../components/Input/Input';
import Button from '../../../components/Button/Button';

const QuizBuilder = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: 30,
    passingMarks: 40,
    maximumMarks: 100,
    negativeMarking: false,
    negativeMarksPerQuestion: 0
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await quizApi.createQuiz({ ...formData, courseRef: courseId });
      alert('Quiz created successfully!');
      navigate(`/teacher/dashboard/courses/${courseId}/quizzes`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Quiz Builder</h1>
      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
        
        <Input 
          label="Quiz Title" 
          required 
          value={formData.title} 
          onChange={e => setFormData({...formData, title: e.target.value})} 
        />
        
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Description</label>
          <textarea 
            rows="3" 
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            value={formData.description}
            onChange={e => setFormData({...formData, description: e.target.value})}
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Input 
            label="Duration (mins)" type="number" required 
            value={formData.duration} onChange={e => setFormData({...formData, duration: Number(e.target.value)})} 
          />
          <Input 
            label="Maximum Marks" type="number" required 
            value={formData.maximumMarks} onChange={e => setFormData({...formData, maximumMarks: Number(e.target.value)})} 
          />
          <Input 
            label="Passing Marks" type="number" required 
            value={formData.passingMarks} onChange={e => setFormData({...formData, passingMarks: Number(e.target.value)})} 
          />
        </div>

        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={formData.negativeMarking}
              onChange={e => setFormData({...formData, negativeMarking: e.target.checked})}
              className="w-4 h-4 text-blue-600 rounded border-gray-300" 
            />
            <span className="text-sm font-medium text-gray-700">Enable Negative Marking</span>
          </label>
          
          {formData.negativeMarking && (
            <Input 
              label="Negative Marks/Q" type="number" step="0.25"
              value={formData.negativeMarksPerQuestion} 
              onChange={e => setFormData({...formData, negativeMarksPerQuestion: Number(e.target.value)})} 
            />
          )}
        </div>

        <div className="pt-4 flex justify-end gap-4 border-t">
          <Button variant="secondary" type="button" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Create & Proceed to Questions'}</Button>
        </div>
      </form>
    </div>
  );
};

export default QuizBuilder;
