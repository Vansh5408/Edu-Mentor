import React, { useEffect, useState, useCallback, useRef } from 'react';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiDatabase, FiCpu } from 'react-icons/fi';
import api from '../../../../services/apiClient';
import QuestionEditor from '../../../../components/exam/QuestionEditor';

const getChapterLabel = (q) => {
  const raw =
    q?.chapterName ||
    (q?.chapter && typeof q.chapter === 'object' ? q.chapter.title || q.chapter.name : q?.chapter) ||
    q?.metadata?.topic;
  return typeof raw === 'string' || typeof raw === 'number' ? String(raw) : '—';
};

const QuestionBankPage = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [showEditor, setShowEditor] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [aiGenerating, setAiGenerating] = useState(false);
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef(null);
  const [filters, setFilters] = useState({
    board: '',
    classLevel: '',
    subject: '',
    difficulty: '',
    search: '',
  });

  const fetchQuestions = useCallback(async (signal) => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.board) params.board = filters.board;
      if (filters.classLevel) params.classLevel = filters.classLevel;
      if (filters.subject.trim()) params.subject = filters.subject.trim();
      if (filters.difficulty) params.difficulty = filters.difficulty;
      if (filters.search.trim()) params.search = filters.search.trim();

      const res = await api.get('/questions', { params, signal });
      if (reqId !== requestIdRef.current) return;
      const payload = res?.data?.data ?? res?.data ?? [];
      const list = Array.isArray(payload) ? payload : payload?.questions || payload?.items || [];
      setQuestions(Array.isArray(list) ? list : []);
    } catch (err) {
      if (err?.name === 'AbortError' || err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
        return;
      }
      if (reqId !== requestIdRef.current) return;
      setError(err.response?.data?.message || 'Unable to load question bank.');
      setQuestions([]);
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      fetchQuestions(controller.signal);
    }, 200);
    return () => {
      clearTimeout(timer);
      abortControllerRef.current?.abort();
    };
  }, [fetchQuestions]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question from the question bank?')) return;
    setFeedback({ type: '', text: '' });
    try {
      await api.delete(`/questions/${id}`);
      setQuestions((prev) => prev.filter((q) => q._id !== id));
      setFeedback({ type: 'success', text: 'Question deleted.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to delete question.' });
    }
  };

  const handleAIGenerate = async () => {
    setAiGenerating(true);
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/questions/ai-generate', {
        board: filters.board || 'CBSE',
        classLevel: filters.classLevel ? Number(filters.classLevel) : 10,
        subject: filters.subject.trim() || 'Mathematics',
        topic: 'Core Concepts',
        bloomLevel: 'applying',
        count: 5,
        difficulty: filters.difficulty || 'medium',
        questionType: 'multiple_choice',
      });
      setFeedback({ type: 'success', text: 'Generated questions added to the bank.' });
      fetchQuestions();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'AI question generation unavailable right now.' });
    } finally {
      setAiGenerating(false);
    }
  };

  if (showEditor) {
    return (
      <QuestionEditor
        initialQuestion={editingQuestion}
        onSaved={() => {
          setFeedback({ type: 'success', text: editingQuestion ? 'Question updated.' : 'Question added to bank.' });
          fetchQuestions();
        }}
        onCancel={() => {
          setShowEditor(false);
          setEditingQuestion(null);
        }}
      />
    );
  }

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Question Bank</h1>
          <p className="text-slate-500 text-sm mt-1">
            Curate CBSE &amp; ICSE MCQs tagged by class, subject, chapter, and difficulty.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleAIGenerate}
            disabled={aiGenerating}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-bold hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            <FiCpu /> {aiGenerating ? 'Generating...' : 'AI Generate'}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingQuestion(null);
              setShowEditor(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors"
          >
            <FiPlus /> Add Question
          </button>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`px-4 py-3 rounded-xl text-sm font-medium border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {error && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            placeholder="Search question..."
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>
        <select
          value={filters.board}
          onChange={(e) => setFilters({ ...filters, board: e.target.value })}
          className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
        >
          <option value="">All Boards</option>
          <option value="CBSE">CBSE</option>
          <option value="ICSE">ICSE</option>
        </select>
        <select
          value={filters.classLevel}
          onChange={(e) => setFilters({ ...filters, classLevel: e.target.value })}
          className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
        >
          <option value="">All Classes</option>
          {['6', '7', '8', '9', '10', '11', '12'].map((c) => (
            <option key={c} value={c}>Class {c}</option>
          ))}
        </select>
        <input
          type="text"
          value={filters.subject}
          onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
          placeholder="Filter Subject..."
          className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:bg-white"
        />
        <select
          value={filters.difficulty}
          onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
          className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
        >
          <option value="">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-slate-500 text-sm">Loading questions...</div>
        ) : questions.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <FiDatabase className="mx-auto text-4xl text-slate-300 mb-3" />
            <p className="font-semibold text-slate-700">No questions match your filters.</p>
            <p className="text-sm mt-1">Click &ldquo;Add Question&rdquo; to populate your question bank.</p>
          </div>
        ) : (
          <table className="w-full text-left min-w-[760px]">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="p-4">Question</th>
                <th className="p-4">Board / Class</th>
                <th className="p-4">Subject / Chapter</th>
                <th className="p-4">Difficulty</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {questions.map((q) => {
                const text = q.questionText || q.content?.text || 'Untitled question';
                const board = q.board || q.metadata?.board || '—';
                const cls = q.classLevel || q.metadata?.classLevel || '';
                const subject = q.subject || q.metadata?.subject || '—';
                const chapter = getChapterLabel(q);
                const diff = (q.difficulty || q.metadata?.difficulty || 'medium').toLowerCase();
                const diffColor =
                  diff === 'hard'
                    ? 'bg-rose-100 text-rose-700'
                    : diff === 'easy'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700';

                return (
                  <tr key={q._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 max-w-md">
                      <p className="font-medium text-slate-900 line-clamp-2">{text}</p>
                    </td>
                    <td className="p-4 text-slate-600 whitespace-nowrap">
                      <span className="font-semibold text-indigo-700">{board}</span>
                      {cls ? ` • Class ${cls}` : ''}
                    </td>
                    <td className="p-4 text-slate-600">
                      <p className="font-semibold text-slate-800">{subject}</p>
                      <p className="text-xs text-slate-500 truncate max-w-[180px]">{chapter}</p>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${diffColor}`}>
                        {diff}
                      </span>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingQuestion(q);
                            setShowEditor(true);
                          }}
                          className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit"
                          aria-label="Edit question"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(q._id)}
                          className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete"
                          aria-label="Delete question"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default QuestionBankPage;
