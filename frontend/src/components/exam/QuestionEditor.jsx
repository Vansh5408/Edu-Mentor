import React, { useState } from 'react';
import api from "../../services/apiClient";

const QuestionEditor = ({ onCancel }) => {
  const [formData, setFormData] = useState({
    type: 'multiple_choice',
    questionText: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: '',
    topic: '',
    difficulty: 'medium'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/questions', {
        type: formData.type,
        content: {
          text: formData.questionText,
          options: formData.options,
          correctAnswer: formData.correctAnswer
        },
        explanation: formData.explanation,
        metadata: {
          topic: formData.topic,
          difficulty: formData.difficulty
        },
        status: 'draft'
      });
      onCancel();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Create Question</h1>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">Cancel</button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Topic</label>
          <input type="text" required className="mt-1 w-full border rounded-md px-3 py-2" value={formData.topic} onChange={e => setFormData({...formData, topic: e.target.value})} />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Question Text</label>
          <textarea required rows="3" className="mt-1 w-full border rounded-md px-3 py-2" value={formData.questionText} onChange={e => setFormData({...formData, questionText: e.target.value})}></textarea>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
          {formData.options.map((opt, idx) => (
            <input 
              key={idx} 
              type="text" 
              placeholder={`Option ${idx + 1}`}
              className="mb-2 w-full border rounded-md px-3 py-2" 
              value={opt} 
              onChange={e => {
                const newOpts = [...formData.options];
                newOpts[idx] = e.target.value;
                setFormData({...formData, options: newOpts});
              }} 
            />
          ))}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Correct Answer (Must match one option exactly)</label>
          <input type="text" required className="mt-1 w-full border rounded-md px-3 py-2" value={formData.correctAnswer} onChange={e => setFormData({...formData, correctAnswer: e.target.value})} />
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700">Save Question</button>
      </form>
    </div>
  );
};

export default QuestionEditor;
