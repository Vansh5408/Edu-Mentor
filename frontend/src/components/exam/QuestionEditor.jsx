import React, { useState } from 'react';
import api from '../../services/apiClient';

const QuestionEditor = ({ onCancel, initialQuestion = null, onSaved = null }) => {
  const isEditing = Boolean(initialQuestion?._id);
  const existingOptions = Array.isArray(initialQuestion?.options)
    ? initialQuestion.options.map((o) => (typeof o === 'string' ? o : o.text || ''))
    : Array.isArray(initialQuestion?.content?.options)
      ? initialQuestion.content.options.map((o) => (typeof o === 'string' ? o : o.text || ''))
      : ['', '', '', ''];

  while (existingOptions.length < 4) existingOptions.push('');

  const [formData, setFormData] = useState({
    board: initialQuestion?.board || 'CBSE',
    classLevel: String(initialQuestion?.classLevel || '10'),
    subject: initialQuestion?.subject || initialQuestion?.metadata?.subject || 'Mathematics',
    chapter: initialQuestion?.chapter || initialQuestion?.chapterName || initialQuestion?.metadata?.topic || '',
    difficulty: (initialQuestion?.difficulty || initialQuestion?.metadata?.difficulty || 'medium').toLowerCase(),
    questionType: initialQuestion?.questionType || initialQuestion?.type || 'MCQ',
    questionText: initialQuestion?.questionText || initialQuestion?.content?.text || '',
    options: existingOptions.slice(0, 4),
    correctAnswer:
      initialQuestion?.correctAnswer ||
      initialQuestion?.content?.correctAnswer ||
      (Array.isArray(initialQuestion?.options)
        ? (initialQuestion.options.find((o) => o?.isCorrect)?.text || '')
        : ''),
    explanation: initialQuestion?.explanation || '',
    marks: initialQuestion?.marks ?? 1,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanOptions = formData.options.map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2) {
      setError('Please enter at least 2 answer options.');
      return;
    }
    if (!formData.correctAnswer.trim()) {
      setError('Please select or enter the correct answer.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        board: formData.board,
        classLevel: Number(formData.classLevel) || formData.classLevel,
        subject: formData.subject.trim(),
        chapter: formData.chapter.trim(),
        chapterName: formData.chapter.trim(),
        difficulty: formData.difficulty,
        questionType: formData.questionType,
        type: 'multiple_choice',
        questionText: formData.questionText.trim(),
        options: cleanOptions.map((text) => ({
          text,
          isCorrect: text === formData.correctAnswer.trim(),
        })),
        correctAnswer: formData.correctAnswer.trim(),
        explanation: formData.explanation.trim(),
        marks: Number(formData.marks) || 1,
        content: {
          text: formData.questionText.trim(),
          options: cleanOptions,
          correctAnswer: formData.correctAnswer.trim(),
        },
        metadata: {
          board: formData.board,
          classLevel: Number(formData.classLevel) || formData.classLevel,
          subject: formData.subject.trim(),
          topic: formData.chapter.trim(),
          difficulty: formData.difficulty,
        },
        status: 'published',
        isActive: true,
      };

      if (isEditing) {
        await api.put(`/questions/${initialQuestion._id}`, payload);
      } else {
        await api.post('/questions', payload);
      }

      if (onSaved) onSaved();
      onCancel?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save question.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {isEditing ? 'Edit Question' : 'Add Question to Bank'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">Tag by Board, Class, Subject, Chapter, and Difficulty for dynamic tests.</p>
        </div>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Board</label>
            <select
              value={formData.board}
              onChange={(e) => setFormData({ ...formData, board: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 bg-white text-sm"
            >
              <option value="CBSE">CBSE</option>
              <option value="ICSE">ICSE</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Class</label>
            <select
              value={formData.classLevel}
              onChange={(e) => setFormData({ ...formData, classLevel: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 bg-white text-sm"
            >
              {['6', '7', '8', '9', '10', '11', '12'].map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Difficulty</label>
            <select
              value={formData.difficulty}
              onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 bg-white text-sm"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Marks</label>
            <input
              type="number"
              min="1"
              value={formData.marks}
              onChange={(e) => setFormData({ ...formData, marks: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Subject</label>
            <input
              type="text"
              required
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="e.g., Mathematics, Physics, Chemistry"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Chapter / Topic</label>
            <input
              type="text"
              required
              value={formData.chapter}
              onChange={(e) => setFormData({ ...formData, chapter: e.target.value })}
              placeholder="e.g., Quadratic Equations, Laws of Motion"
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Question Text</label>
          <textarea
            required
            rows="3"
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            value={formData.questionText}
            onChange={(e) => setFormData({ ...formData, questionText: e.target.value })}
            placeholder="Write the full question stem..."
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
            Options (select radio for the correct answer)
          </label>
          <div className="space-y-2.5">
            {formData.options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <input
                  type="radio"
                  name="correctOptionRadio"
                  checked={Boolean(opt.trim()) && formData.correctAnswer === opt.trim()}
                  onChange={() => opt.trim() && setFormData({ ...formData, correctAnswer: opt.trim() })}
                  className="w-4 h-4 text-emerald-600 cursor-pointer shrink-0"
                  aria-label={`Mark option ${idx + 1} as correct`}
                />
                <input
                  type="text"
                  required={idx < 2}
                  placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                  className="flex-1 border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  value={opt}
                  onChange={(e) => {
                    const newVal = e.target.value;
                    setFormData((prev) => {
                      const prevVal = prev.options[idx].trim();
                      const newOpts = [...prev.options];
                      newOpts[idx] = newVal;
                      return {
                        ...prev,
                        options: newOpts,
                        correctAnswer: prev.correctAnswer === prevVal ? newVal.trim() : prev.correctAnswer,
                      };
                    });
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
            Detailed Explanation (shown after submission)
          </label>
          <textarea
            rows="3"
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            value={formData.explanation}
            onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
            placeholder="Step-by-step solution or concept note..."
          />
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold hover:bg-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : isEditing ? 'Update Question' : 'Save Question'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default QuestionEditor;
