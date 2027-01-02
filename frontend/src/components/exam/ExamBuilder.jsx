import React, { useState } from 'react';
import api from '../../services/apiClient';

const ExamBuilder = ({ onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    type: 'school_exam',
    board: 'CBSE',
    classLevel: '10',
    subject: '',
    durationMinutes: 60,
    passingPercentage: 40,
    isAdaptive: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/exams', {
        ...formData,
        durationMinutes: Number(formData.durationMinutes),
        passingPercentage: Number(formData.passingPercentage),
        status: 'published',
      });
      onCancel?.();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to publish exam.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Exam Builder</h1>
        <button type="button" onClick={onCancel} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
          Cancel
        </button>
      </div>

      {error && (
        <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200 space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Exam Title</label>
          <input
            type="text"
            required
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., CBSE Class 10 Science Mock Exam"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Exam Type</label>
            <select
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 bg-white"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            >
              <option value="practice">Practice Test</option>
              <option value="school_exam">School Exam</option>
              <option value="competitive">Competitive Exam</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Board</label>
            <select
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 bg-white"
              value={formData.board}
              onChange={(e) => setFormData({ ...formData, board: e.target.value })}
            >
              <option value="CBSE">CBSE</option>
              <option value="ICSE">ICSE</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Class</label>
            <select
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 bg-white"
              value={formData.classLevel}
              onChange={(e) => setFormData({ ...formData, classLevel: e.target.value })}
            >
              {['6', '7', '8', '9', '10', '11', '12'].map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Subject</label>
            <input
              type="text"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="Mathematics, Physics..."
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Duration (mins)</label>
            <input
              type="number"
              min="5"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5"
              value={formData.durationMinutes}
              onChange={(e) => setFormData({ ...formData, durationMinutes: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Passing %</label>
            <input
              type="number"
              min="1"
              max="100"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5"
              value={formData.passingPercentage}
              onChange={(e) => setFormData({ ...formData, passingPercentage: e.target.value })}
            />
          </div>
        </div>

        <label htmlFor="adaptive" className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
          <input
            type="checkbox"
            id="adaptive"
            checked={formData.isAdaptive}
            onChange={(e) => setFormData({ ...formData, isAdaptive: e.target.checked })}
            className="h-4 w-4 text-indigo-600 rounded border-slate-300"
          />
          <span className="text-sm font-medium text-slate-700">Enable Adaptive Testing (IRT Engine)</span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold text-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Publishing...' : 'Publish Exam'}
        </button>
      </form>
    </div>
  );
};

export default ExamBuilder;
