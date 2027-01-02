import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import {
  FiZap, FiBookOpen, FiClock, FiTarget, FiCheckCircle, FiPlay,
  FiLayers, FiSliders, FiAward, FiArrowRight, FiAlertCircle, FiRotateCcw,
} from 'react-icons/fi';
import { quizApi } from '../services/quizApi';
import { useQuiz } from '../contexts/QuizContext';
import Button from '../../../components/Button/Button';

const QUESTION_COUNTS = [5, 10, 15, 20, 25, 30];
const DIFFICULTIES = [
  { value: 'all', label: 'Mixed (All)' },
  { value: 'Easy', label: 'Easy' },
  { value: 'Medium', label: 'Medium' },
  { value: 'Hard', label: 'Hard' },
];

const PublishedQuizInstructions = ({ quizId }) => {
  const navigate = useNavigate();
  const { startAttempt } = useQuiz();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchQuiz = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await quizApi.getQuizById(quizId);
        if (active) setQuiz(res?.data?.data ?? null);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Quiz not found or unavailable.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchQuiz();
    return () => { active = false; };
  }, [quizId]);

  const handleStart = async () => {
    setStarting(true);
    setError('');
    try {
      const { attempt } = await startAttempt(quizId);
      if (attempt?._id) {
        navigate(`/student/quiz/attempt/${attempt._id}`);
      } else {
        navigate(`/student/quiz/${quizId}/attempt`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start quiz.');
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center min-h-[50vh] text-slate-500 gap-3">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-sm font-medium">Loading quiz instructions...</p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="max-w-xl mx-auto p-8 mt-12 bg-white rounded-2xl border border-slate-200 text-center space-y-4">
        <FiAlertCircle className="mx-auto text-4xl text-rose-500" />
        <h2 className="text-xl font-bold text-slate-900">Quiz Not Found</h2>
        <p className="text-sm text-slate-500">{error || 'This assessment may have been removed or unpublished.'}</p>
        <Link to="/student/quizzes">
          <Button>Go to Test Engine Hub</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 sm:p-8 mt-6">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-700 to-purple-700 p-7 text-white">
          <div className="flex flex-wrap gap-2 mb-3">
            {quiz.board && (
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold">{quiz.board}</span>
            )}
            {quiz.classLevel && (
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold">Class {quiz.classLevel}</span>
            )}
            {quiz.subject && (
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold">{quiz.subject}</span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mb-2">{quiz.title}</h1>
          {quiz.description && <p className="text-indigo-100 text-sm">{quiz.description}</p>}
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 p-4 rounded-xl text-center border border-slate-100">
              <FiClock className="mx-auto text-indigo-600 mb-1" />
              <p className="text-xs text-slate-500 font-semibold">Duration</p>
              <p className="font-black text-slate-900">{quiz.duration || 30} min</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl text-center border border-slate-100">
              <FiTarget className="mx-auto text-emerald-600 mb-1" />
              <p className="text-xs text-slate-500 font-semibold">Total Marks</p>
              <p className="font-black text-slate-900">{quiz.maximumMarks ?? '—'}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl text-center border border-slate-100">
              <FiCheckCircle className="mx-auto text-amber-600 mb-1" />
              <p className="text-xs text-slate-500 font-semibold">Passing</p>
              <p className="font-black text-slate-900">{quiz.passingMarks ?? '—'}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl text-center border border-slate-100">
              <FiLayers className="mx-auto text-purple-600 mb-1" />
              <p className="text-xs text-slate-500 font-semibold">Questions</p>
              <p className="font-black text-slate-900">{quiz.questionCount ?? quiz.questions?.length ?? 'Auto'}</p>
            </div>
          </div>

          <div className="bg-indigo-50/70 border border-indigo-100 p-5 rounded-2xl">
            <h3 className="font-bold text-indigo-950 mb-3 text-sm">Exam Rules &amp; Instructions</h3>
            <ul className="list-disc list-inside space-y-1.5 text-sm text-indigo-900/90">
              <li>Timer runs continuously once started and auto-submits when time runs out.</li>
              <li>Use the Question Palette to jump between questions or mark any item for review.</li>
              <li>Your responses are automatically saved as you progress.</li>
              {quiz.negativeMarking && (
                <li>
                  <strong>Negative Marking:</strong> {quiz.negativeMarksPerQuestion || 0.25} marks deducted per wrong answer.
                </li>
              )}
              <li>Detailed solutions and chapter-wise accuracy appear immediately after submission.</li>
            </ul>
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <Button variant="secondary" onClick={() => navigate('/student/quizzes')}>
              Back to Test Hub
            </Button>
            <Button onClick={handleStart} isLoading={starting} className="px-7 py-3 text-sm font-bold">
              <FiPlay /> {starting ? 'Initializing...' : 'Start Assessment Now'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const DynamicTestHub = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { startDynamicAttempt } = useQuiz();

  const initialTab = location.pathname.endsWith('/history')
    ? 'history'
    : searchParams.get('tab') || 'builder';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [meta, setMeta] = useState({ boards: ['CBSE', 'ICSE'], classes: [], subjects: [], chapters: [], totalQuestions: 0 });
  const [metaLoading, setMetaLoading] = useState(true);
  const [config, setConfig] = useState({
    board: 'CBSE',
    classLevel: '',
    subject: '',
    chapter: '',
    chapterKey: '',
    difficulty: 'all',
    questionCount: 10,
    duration: 15,
  });

  const [previewInfo, setPreviewInfo] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const [publishedQuizzes, setPublishedQuizzes] = useState([]);
  const [quizzesLoading, setQuizzesLoading] = useState(false);

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    const tabParam = location.pathname.endsWith('/history')
      ? 'history'
      : searchParams.get('tab');
    if (tabParam && ['builder', 'published', 'history'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [location.pathname, searchParams]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError('');
    if (location.pathname.endsWith('/history')) {
      navigate(tab === 'builder' ? '/student/quizzes' : `/student/quizzes?tab=${tab}`, { replace: true });
      return;
    }
    setSearchParams(tab === 'builder' ? {} : { tab });
  };

  // Load cascading metadata from MongoDB question bank
  useEffect(() => {
    let active = true;
    const loadMeta = async () => {
      setMetaLoading(true);
      try {
        const params = {};
        if (config.board && config.board !== 'all') params.board = config.board;
        if (config.classLevel) params.classLevel = config.classLevel;
        if (config.subject) params.subject = config.subject;

        const res = await quizApi.getQuestionMeta(params);
        if (!active) return;
        const data = res?.data?.data ?? {};
        setMeta({
          boards: Array.isArray(data.boards) && data.boards.length ? data.boards : ['CBSE', 'ICSE'],
          classes: Array.isArray(data.classes) ? data.classes : [],
          subjects: Array.isArray(data.subjects) ? data.subjects : [],
          chapters: Array.isArray(data.chapters) ? data.chapters : [],
          totalQuestions: data.totalQuestions ?? 0,
        });
      } catch (err) {
        console.error('Failed loading question meta', err);
      } finally {
        if (active) setMetaLoading(false);
      }
    };
    loadMeta();
    return () => { active = false; };
  }, [config.board, config.classLevel, config.subject]);

  // Load published quizzes when tab opens
  const loadPublishedQuizzes = useCallback(async () => {
    setQuizzesLoading(true);
    try {
      const params = { published: true, limit: 30 };
      if (config.board && config.board !== 'all') params.board = config.board;
      const res = await quizApi.getQuizzes(params);
      const payload = res?.data?.data ?? [];
      setPublishedQuizzes(Array.isArray(payload) ? payload : payload.quizzes || []);
    } catch (err) {
      console.error('Failed loading quizzes', err);
      setPublishedQuizzes([]);
    } finally {
      setQuizzesLoading(false);
    }
  }, [config.board]);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await quizApi.getAttemptHistory({ limit: 30 });
      const payload = res?.data?.data ?? [];
      setHistory(Array.isArray(payload) ? payload : payload.attempts || []);
    } catch (err) {
      console.error('Failed loading attempt history', err);
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'published') loadPublishedQuizzes();
    if (activeTab === 'history') loadHistory();
  }, [activeTab, loadPublishedQuizzes, loadHistory]);

  const makeChapterKey = (ch) =>
    `${ch?.board || ''}|${ch?.classLevel || ''}|${ch?.subject || ''}|${ch?.chapter || ''}`;

  const matchingChapterPool = useMemo(() => {
    if (config.chapterKey) {
      const exact = meta.chapters.find((c) => makeChapterKey(c) === config.chapterKey);
      return exact ? Number(exact.count) || 0 : 0;
    }
    if (!config.chapter) {
      return meta.chapters.reduce((sum, c) => sum + (Number(c.count) || 0), 0) || meta.totalQuestions;
    }
    return meta.chapters
      .filter((c) => c.chapter === config.chapter)
      .reduce((sum, c) => sum + (Number(c.count) || 0), 0);
  }, [meta, config.chapter, config.chapterKey]);

  const buildPayload = () => {
    const safeCount = Math.max(1, Number(config.questionCount) || 10);
    const rawDuration = Number(config.duration);
    const safeDuration = Number.isFinite(rawDuration) && rawDuration >= 5
      ? Math.min(180, rawDuration)
      : Math.max(10, Math.ceil(safeCount * 1.5));

    const payload = {
      questionCount: safeCount,
      duration: safeDuration,
    };
    if (config.board && config.board !== 'all') payload.board = config.board;
    if (config.classLevel) payload.classLevel = config.classLevel;
    if (config.subject) payload.subject = config.subject;
    if (config.chapter) payload.chapter = config.chapter;
    if (config.difficulty && config.difficulty !== 'all') payload.difficulty = config.difficulty;
    return payload;
  };

  const handlePreviewCount = async () => {
    setPreviewing(true);
    setError('');
    try {
      const res = await quizApi.generateDynamicTest(buildPayload());
      setPreviewInfo(res?.data?.data ?? null);
    } catch (err) {
      setPreviewInfo(null);
      setError(err.response?.data?.message || 'No matching questions found for these filters.');
    } finally {
      setPreviewing(false);
    }
  };

  const handleStartDynamic = async () => {
    setStarting(true);
    setError('');
    try {
      const { attempt } = await startDynamicAttempt(buildPayload());
      if (attempt?._id) {
        navigate(`/student/quiz/attempt/${attempt._id}`);
      } else {
        throw new Error('Server did not return an attempt ID.');
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Unable to generate randomized test. Try broadening your filters.');
    } finally {
      setStarting(false);
    }
  };

  const resetFilters = () => {
    setConfig({
      board: 'all',
      classLevel: '',
      subject: '',
      chapter: '',
      chapterKey: '',
      difficulty: 'all',
      questionCount: 10,
      duration: 15,
    });
    setPreviewInfo(null);
    setError('');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-20 space-y-7">
      {/* Banner Header */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 text-white p-6 sm:p-8 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/25 border border-indigo-400/30 text-indigo-200 text-xs font-bold uppercase tracking-wider mb-3">
              <FiZap className="text-amber-300" /> Smart Test Engine
            </span>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight mb-2">
              CBSE &amp; ICSE Randomized Practice Tests
            </h1>
            <p className="text-slate-300 text-sm sm:text-base">
              Pick your board, class, subject, chapter, and difficulty to generate a fresh non-repeating MCQ test with live timer and step-by-step solutions.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/10 text-center min-w-[120px]">
              <p className="text-2xl font-black text-amber-300">{metaLoading ? '—' : meta.totalQuestions}</p>
              <p className="text-[11px] font-semibold text-indigo-100 uppercase tracking-wider mt-0.5">Questions Live</p>
            </div>
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/10 text-center min-w-[120px]">
              <p className="text-2xl font-black text-emerald-300">{meta.boards.length}</p>
              <p className="text-[11px] font-semibold text-indigo-100 uppercase tracking-wider mt-0.5">Boards Covered</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl w-fit">
        {[
          { id: 'builder', label: 'Build Dynamic Test', icon: FiSliders },
          { id: 'published', label: 'Published Quizzes', icon: FiBookOpen },
          { id: 'history', label: 'Attempt History', icon: FiAward },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                active ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2">
          <FiAlertCircle className="shrink-0" />
          {error}
        </div>
      )}

      {/* TAB 1: Dynamic Test Configurator */}
      {activeTab === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">Configure Your Test</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600"
              >
                <FiRotateCcw /> Reset Filters
              </button>
            </div>

            {/* Board Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                1. Education Board
              </label>
              <div className="flex flex-wrap gap-2.5">
                {['all', ...meta.boards].map((board) => {
                  const selected = config.board === board;
                  return (
                    <button
                      key={board}
                      type="button"
                      onClick={() => {
                        setConfig((prev) => ({ ...prev, board, classLevel: '', subject: '', chapter: '', chapterKey: '' }));
                        setPreviewInfo(null);
                      }}
                      className={`px-5 py-2.5 rounded-xl text-sm font-bold border transition-all ${
                        selected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-500/25'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {board === 'all' ? 'All Boards' : board}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Class & Subject */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  2. Class / Grade
                </label>
                <select
                  value={config.classLevel}
                  onChange={(e) => {
                    setConfig((prev) => ({ ...prev, classLevel: e.target.value, subject: '', chapter: '', chapterKey: '' }));
                    setPreviewInfo(null);
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                >
                  <option value="">All Classes</option>
                  {(meta.classes.length ? meta.classes : ['6', '7', '8', '9', '10', '11', '12']).map((cls) => (
                    <option key={cls} value={cls}>Class {cls}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  3. Subject
                </label>
                <select
                  value={config.subject}
                  onChange={(e) => {
                    setConfig((prev) => ({ ...prev, subject: e.target.value, chapter: '', chapterKey: '' }));
                    setPreviewInfo(null);
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                >
                  <option value="">All Subjects</option>
                  {meta.subjects.map((subj) => (
                    <option key={subj} value={subj}>{subj}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Chapter */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                4. Chapter Focus
              </label>
              <select
                value={config.chapterKey}
                onChange={(e) => {
                  const key = e.target.value;
                  const found = meta.chapters.find((c) => makeChapterKey(c) === key);
                  setConfig((prev) => ({
                    ...prev,
                    chapterKey: key,
                    chapter: found ? found.chapter : '',
                    board: found?.board || prev.board,
                    classLevel: found?.classLevel ? String(found.classLevel) : prev.classLevel,
                    subject: found?.subject || prev.subject,
                  }));
                  setPreviewInfo(null);
                }}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <option value="">All Chapters ({matchingChapterPool} questions available)</option>
                {meta.chapters.map((ch, idx) => {
                  const key = makeChapterKey(ch);
                  return (
                    <option key={`${key}-${idx}`} value={key}>
                      {ch.chapter} — {ch.subject} (Class {ch.classLevel}, {ch.board}) • {ch.count} Qs
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                5. Difficulty Level
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {DIFFICULTIES.map((diff) => {
                  const selected = config.difficulty === diff.value;
                  return (
                    <button
                      key={diff.value}
                      type="button"
                      onClick={() => {
                        setConfig((prev) => ({ ...prev, difficulty: diff.value }));
                        setPreviewInfo(null);
                      }}
                      className={`py-2.5 px-3 rounded-xl text-sm font-bold border transition-all ${
                        selected
                          ? diff.value === 'Hard'
                            ? 'bg-rose-600 text-white border-rose-600'
                            : diff.value === 'Easy'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : diff.value === 'Medium'
                                ? 'bg-amber-500 text-white border-amber-500'
                                : 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {diff.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question Count & Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  6. Number of Questions
                </label>
                <div className="flex flex-wrap gap-2">
                  {QUESTION_COUNTS.map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => {
                        setConfig((prev) => ({
                          ...prev,
                          questionCount: cnt,
                          duration: Math.max(10, Math.ceil(cnt * 1.5)),
                        }));
                        setPreviewInfo(null);
                      }}
                      className={`w-12 h-10 rounded-xl text-sm font-bold border transition-all ${
                        config.questionCount === cnt
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  7. Time Limit (minutes)
                </label>
                <input
                  type="number"
                  min="5"
                  max="180"
                  value={config.duration}
                  onChange={(e) => setConfig((prev) => ({ ...prev, duration: e.target.value === '' ? '' : Number(e.target.value) }))}
                  onBlur={() => setConfig((prev) => {
                    const num = Number(prev.duration);
                    if (!Number.isFinite(num) || num < 5) return { ...prev, duration: 5 };
                    if (num > 180) return { ...prev, duration: 180 };
                    return { ...prev, duration: Math.round(num) };
                  })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
              </div>
            </div>
          </div>

          {/* Summary Launch Card */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between h-fit sticky top-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900">Test Blueprint</h3>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {matchingChapterPool} in pool
                </span>
              </div>

              <div className="space-y-3 text-sm border-y border-slate-100 py-4">
                <div className="flex justify-between">
                  <span className="text-slate-500">Board</span>
                  <span className="font-bold text-slate-900">{config.board === 'all' ? 'All Boards' : config.board}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Class</span>
                  <span className="font-bold text-slate-900">{config.classLevel ? `Class ${config.classLevel}` : 'All'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Subject</span>
                  <span className="font-bold text-slate-900">{config.subject || 'All'}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Chapter</span>
                  <span className="font-bold text-slate-900 text-right truncate">{config.chapter || 'All Chapters'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Difficulty</span>
                  <span className="font-bold text-slate-900">{config.difficulty === 'all' ? 'Mixed' : config.difficulty}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Questions</span>
                  <span className="font-bold text-indigo-700">{config.questionCount} Randomized MCQs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Duration</span>
                  <span className="font-bold text-slate-900">{config.duration} mins</span>
                </div>
              </div>

              {previewInfo && (
                <div className={`p-3.5 rounded-xl text-xs font-medium border ${
                  previewInfo.insufficientQuestions
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}>
                  Ready! <strong>{previewInfo.actualCount}</strong> unique questions matched ({previewInfo.totalMarks} marks total).
                  {previewInfo.insufficientQuestions && (
                    <span className="block mt-1">
                      Fewer questions matched than requested ({previewInfo.requestedCount}); we will serve all {previewInfo.actualCount}.
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-3 mt-6">
              <button
                type="button"
                onClick={handleStartDynamic}
                disabled={starting || metaLoading}
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-extrabold text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 disabled:opacity-60 transition-all cursor-pointer"
              >
                <FiZap />
                {starting ? 'Generating Test...' : 'Generate & Start Randomized Test'}
              </button>

              <button
                type="button"
                onClick={handlePreviewCount}
                disabled={previewing || metaLoading}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors"
              >
                {previewing ? 'Checking Pool...' : 'Check Matching Question Count'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Published Quizzes */}
      {activeTab === 'published' && (
        <div>
          {quizzesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : publishedQuizzes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <FiBookOpen className="mx-auto text-4xl text-slate-300 mb-3" />
              <p className="font-bold text-slate-800">No published quizzes found</p>
              <p className="text-sm text-slate-500 mt-1 mb-4">Use the Dynamic Test Builder to generate a custom chapter test instantly.</p>
              <Button onClick={() => switchTab('builder')}>Open Test Builder</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {publishedQuizzes.map((quiz) => (
                <div
                  key={quiz._id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {quiz.board && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700">
                          {quiz.board}
                        </span>
                      )}
                      {quiz.classLevel && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700">
                          Class {quiz.classLevel}
                        </span>
                      )}
                      {quiz.difficulty && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700">
                          {quiz.difficulty}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900 mb-1">{quiz.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-4">{quiz.description || quiz.subject || 'Practice assessment'}</p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 font-semibold border-t border-slate-100 pt-3 mb-4">
                      <span className="flex items-center gap-1"><FiClock /> {quiz.duration || 30} min</span>
                      <span>{quiz.questionCount ?? 0} Qs</span>
                      <span>{quiz.maximumMarks ?? 0} Marks</span>
                    </div>
                    <Link
                      to={`/student/quiz/${quiz._id}/start`}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-colors"
                    >
                      Start Quiz <FiArrowRight />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Attempt History */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          {historyLoading ? (
            <div className="p-10 text-center text-slate-500 text-sm">Loading your test history...</div>
          ) : history.length === 0 ? (
            <div className="p-12 text-center">
              <FiAward className="mx-auto text-4xl text-slate-300 mb-3" />
              <p className="font-bold text-slate-800">No test attempts yet</p>
              <p className="text-sm text-slate-500 mt-1 mb-4">Complete your first dynamic or chapter quiz to see detailed analytics here.</p>
              <Button onClick={() => switchTab('builder')}>Generate Your First Test</Button>
            </div>
          ) : (
            <table className="w-full text-left min-w-[740px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="p-4">Test / Chapter</th>
                  <th className="p-4">Board / Class</th>
                  <th className="p-4">Score</th>
                  <th className="p-4">Accuracy</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {history.map((att) => {
                  const attId = att._id || att.attemptId;
                  const pct = Math.round(Number(att.percentage || 0));
                  const acc = Math.round(Number(att.accuracy || 0));
                  const inProgress = att.status === 'In Progress';
                  return (
                    <tr key={attId} className="hover:bg-slate-50/70">
                      <td className="p-4">
                        <p className="font-bold text-slate-900">{att.title || att.quizRef?.title || 'Dynamic Practice Test'}</p>
                        <p className="text-xs text-slate-500">
                          {[att.subject, att.chapter].filter(Boolean).join(' • ') || 'Mixed Topics'}
                        </p>
                      </td>
                      <td className="p-4 text-slate-600">
                        {[att.board, att.classLevel ? `Class ${att.classLevel}` : ''].filter(Boolean).join(' • ') || '—'}
                      </td>
                      <td className="p-4 font-bold text-slate-900">
                        {inProgress ? '—' : `${pct}%`}
                      </td>
                      <td className="p-4 text-slate-600">
                        {inProgress ? '—' : `${acc}%`}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            inProgress
                              ? 'bg-amber-100 text-amber-700'
                              : att.passed
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {inProgress ? 'In Progress' : att.passed ? 'Passed' : 'Needs Practice'}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 text-xs">
                        {att.createdAt ? new Date(att.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="p-4 text-right">
                        {inProgress ? (
                          <Link
                            to={`/student/quiz/attempt/${attId}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-bold hover:bg-amber-600"
                          >
                            Resume
                          </Link>
                        ) : (
                          <Link
                            to={`/student/quiz/result/${attId}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold hover:bg-indigo-100"
                          >
                            View Solutions
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

const QuizLandingPage = () => {
  const { quizId } = useParams();
  if (quizId) {
    return <PublishedQuizInstructions quizId={quizId} />;
  }
  return <DynamicTestHub />;
};

export default QuizLandingPage;
