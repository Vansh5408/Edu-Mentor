import React, { useState } from 'react';
import api from "../../services/apiClient";

const ExamBuilder = ({ onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    type: 'school_exam',
    passingPercentage: 40,
    isAdaptive: false
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/exams', {
        ...formData,
        status: 'published'
      });
      onCancel();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Exam Builder</h1>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">Cancel</button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Exam Title</label>
          <input type="text" required className="mt-1 w-full border rounded-md px-3 py-2" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Exam Type</label>
          <select className="mt-1 w-full border rounded-md px-3 py-2" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
            <option value="practice">Practice Test</option>
            <option value="school_exam">School Exam</option>
            <option value="competitive">Competitive Exam</option>
          </select>
        </div>

        <div className="flex items-center space-x-3">
          <input type="checkbox" id="adaptive" checked={formData.isAdaptive} onChange={e => setFormData({...formData, isAdaptive: e.target.checked})} className="h-4 w-4 text-blue-600 rounded border-gray-300" />
          <label htmlFor="adaptive" className="text-sm font-medium text-gray-700">Enable Adaptive Testing (IRT Engine)</label>
        </div>

        <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700">Publish Exam</button>
      </form>
    </div>
  );
};

export default ExamBuilder;
