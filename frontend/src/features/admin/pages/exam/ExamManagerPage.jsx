import React, { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiFileText } from 'react-icons/fi';
import api from '../../../../services/apiClient';
import ExamBuilder from '../../../../components/exam/ExamBuilder';

const ExamManagerPage = () => {
  const [showBuilder, setShowBuilder] = useState(false);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadExams = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/exams');
      const payload = res?.data?.data ?? [];
      const list = Array.isArray(payload) ? payload : (Array.isArray(payload?.exams) ? payload.exams : []);
      setExams(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load exams right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExams();
  }, [loadExams]);

  if (showBuilder) {
    return (
      <ExamBuilder
        onCancel={() => {
          setShowBuilder(false);
          loadExams();
        }}
      />
    );
  }

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Exam Manager</h1>
          <p className="text-slate-500 text-sm mt-1">Create and oversee school, competitive, and practice exams.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowBuilder(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors"
        >
          <FiPlus /> Create Exam
        </button>
      </div>

      {error && (
        <div className="mb-5 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-slate-500 text-sm">Loading exams...</div>
        ) : exams.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <FiFileText className="mx-auto text-4xl text-slate-300 mb-3" />
            <p className="font-semibold text-slate-700">No exams created yet.</p>
            <p className="text-sm mt-1">Click &ldquo;Create Exam&rdquo; to launch the builder.</p>
          </div>
        ) : (
          <table className="w-full text-left min-w-[600px]">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="p-4">Title</th>
                <th className="p-4">Type</th>
                <th className="p-4">Passing %</th>
                <th className="p-4">Adaptive</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {exams.map((exam) => (
                <tr key={exam._id} className="hover:bg-slate-50/70">
                  <td className="p-4 font-semibold text-slate-900">{exam.title}</td>
                  <td className="p-4 text-slate-600 capitalize">{(exam.type || 'practice').replace(/_/g, ' ')}</td>
                  <td className="p-4 text-slate-600">{exam.passingPercentage ?? 40}%</td>
                  <td className="p-4 text-slate-600">{exam.isAdaptive ? 'Yes' : 'No'}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        exam.status === 'published' || exam.status === 'Published'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {exam.status || 'Draft'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ExamManagerPage;
