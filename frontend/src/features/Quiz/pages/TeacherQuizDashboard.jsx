import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FiPlus, FiTrash2, FiBarChart2, FiCheckCircle, FiDatabase, FiX, FiLayers,
  FiLink, FiGlobe,
} from 'react-icons/fi';
import { quizApi } from '../services/quizApi';
import Button from '../../../components/Button/Button';

const TeacherQuizDashboard = () => {
  const { courseId } = useParams();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Analytics modal state
  const [analyticsModal, setAnalyticsModal] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  // Manage Questions modal state
  const [managingQuiz, setManagingQuiz] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [bankQuestions, setBankQuestions] = useState([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [linkingBusy, setLinkingBusy] = useState(false);
  const mountedRef = useRef(true);
  const managingQuizIdRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      managingQuizIdRef.current = null;
    };
  }, []);

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = courseId
        ? await quizApi.getCourseQuizzes(courseId)
        : await quizApi.getQuizzes({ mine: true, limit: 50 });
      const payload = res?.data?.data ?? [];
      setQuizzes(Array.isArray(payload) ? payload : payload.quizzes || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load quizzes.');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  const handleTogglePublish = async (quiz) => {
    const currentlyPublished = quiz.status === 'Published' || quiz.isPublished === true;
    const nextStatus = currentlyPublished ? 'Draft' : 'Published';
    try {
      await quizApi.updateQuiz(quiz._id, { status: nextStatus, isPublished: !currentlyPublished });
      setFeedback({ type: 'success', text: `Quiz marked as ${nextStatus}.` });
      fetchQuizzes();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to update quiz status.' });
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm('Delete this quiz permanently?')) return;
    try {
      await quizApi.deleteQuiz(quizId);
      setQuizzes((prev) => prev.filter((q) => q._id !== quizId));
      setFeedback({ type: 'success', text: 'Quiz deleted.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to delete quiz.' });
    }
  };

  const openAnalytics = async (quiz) => {
    setAnalyticsModal({ quiz, data: null });
    setAnalyticsLoading(true);
    try {
      const res = await quizApi.getQuizAnalytics(quiz._id);
      setAnalyticsModal({ quiz, data: res?.data?.data ?? null });
    } catch (err) {
      setAnalyticsModal({ quiz, error: err.response?.data?.message || 'Analytics unavailable.' });
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const closeManageQuestions = () => {
    managingQuizIdRef.current = null;
    setManagingQuiz(null);
    setModalError('');
    setQuestionsLoading(false);
  };

  const openManageQuestions = async (quiz) => {
    managingQuizIdRef.current = quiz._id;
    setManagingQuiz(quiz);
    setQuizQuestions([]);
    setBankQuestions([]);
    setModalError('');
    setQuestionsLoading(true);
    try {
      const [qRes, bRes] = await Promise.allSettled([
        quizApi.getQuizQuestions(quiz._id),
        quizApi.searchQuestions({
          board: quiz.board || undefined,
          classLevel: quiz.classLevel || undefined,
          subject: quiz.subject || undefined,
          limit: 30,
        }),
      ]);
      if (!mountedRef.current || managingQuizIdRef.current !== quiz._id) return;

      const errs = [];
      if (qRes.status === 'fulfilled') {
        const list = qRes.value?.data?.data ?? [];
        setQuizQuestions(Array.isArray(list) ? list : []);
      } else {
        errs.push(qRes.reason?.response?.data?.message || 'Failed to load attached quiz questions.');
      }
      if (bRes.status === 'fulfilled') {
        const payload = bRes.value?.data?.data ?? [];
        setBankQuestions(Array.isArray(payload) ? payload : payload.questions || []);
      } else {
        errs.push(bRes.reason?.response?.data?.message || 'Failed to load Question Bank items.');
      }
      if (errs.length > 0) setModalError(errs.join(' '));
    } catch (err) {
      if (mountedRef.current && managingQuizIdRef.current === quiz._id) {
        setModalError(err?.response?.data?.message || err?.message || 'Unable to load questions.');
      }
    } finally {
      if (mountedRef.current && managingQuizIdRef.current === quiz._id) {
        setQuestionsLoading(false);
      }
    }
  };

  const handleLinkBankQuestion = async (questionId) => {
    if (!managingQuiz) return;
    const quizSnapshot = managingQuiz;
    setLinkingBusy(true);
    setModalError('');
    try {
      await quizApi.addQuestion(quizSnapshot._id, { questionId });
      if (mountedRef.current && managingQuizIdRef.current === quizSnapshot._id) {
        await openManageQuestions(quizSnapshot);
      }
      fetchQuizzes();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to link question.' });
    } finally {
      setLinkingBusy(false);
    }
  };

  const handleRemoveQuestion = async (questionId) => {
    try {
      await quizApi.deleteQuestion(questionId);
      setQuizQuestions((prev) => prev.filter((q) => q._id !== questionId));
      fetchQuizzes();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to remove question.' });
    }
  };

  const createQuizPath = courseId
    ? `/teacher/dashboard/courses/${courseId}/quizzes/new`
    : '/teacher/dashboard/quizzes/new';

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {courseId ? 'Course Quizzes' : 'Quizzes & Test Management'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Create quizzes, link questions from the bank, publish to students, and inspect attempt performance.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/teacher/dashboard/question-bank">
            <Button variant="secondary" className="text-sm"><FiDatabase /> Question Bank</Button>
          </Link>
          <Link to={createQuizPath}>
            <Button className="text-sm"><FiPlus /> Create New Quiz</Button>
          </Link>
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

      {loading ? (
        <div className="p-10 text-center text-slate-500 text-sm">Loading quizzes...</div>
      ) : quizzes.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border border-slate-200">
          <FiLayers className="mx-auto text-4xl text-slate-300 mb-3" />
          <p className="font-bold text-slate-800 mb-1">No quizzes created yet.</p>
          <p className="text-sm text-slate-500 mb-5">Build your first quiz or populate the Question Bank to enable dynamic tests.</p>
          <Link to={createQuizPath}>
            <Button>Create Your First Quiz</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {quizzes.map((quiz) => {
            const published = quiz.status === 'Published' || quiz.isPublished === true;
            return (
              <div
                key={quiz._id}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap justify-between items-center gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-lg text-slate-900">{quiz.title}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        published ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {published ? 'Published' : 'Draft'}
                    </span>
                    {quiz.board && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700">
                        {quiz.board}
                      </span>
                    )}
                    {quiz.classLevel && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                        Class {quiz.classLevel}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500">
                    {[
                      quiz.subject,
                      quiz.chapter,
                      `${quiz.questionCount ?? 0} Questions`,
                      `${quiz.duration || 30} mins`,
                      `${quiz.maximumMarks || 0} marks`,
                    ]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openManageQuestions(quiz)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    <FiLink /> Questions
                  </button>
                  <button
                    type="button"
                    onClick={() => openAnalytics(quiz)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold"
                  >
                    <FiBarChart2 /> Analytics
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(quiz)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold ${
                      published
                        ? 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    <FiGlobe /> {published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuiz(quiz._id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete Quiz"
                    aria-label="Delete Quiz"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Manage Questions Modal */}
      {managingQuiz && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-lg text-slate-900">Manage Questions: {managingQuiz.title}</h2>
                <p className="text-xs text-slate-500">Attached questions ({quizQuestions.length}) • Link from Question Bank below</p>
              </div>
              <button type="button" onClick={closeManageQuestions} className="p-1.5 text-slate-400 hover:text-slate-700">
                <FiX size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {modalError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
                  {modalError}
                </div>
              )}
              {questionsLoading ? (
                <div className="py-10 text-center text-sm text-slate-500">Loading quiz and Question Bank items...</div>
              ) : (
                <>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Questions Currently in Quiz
                </h3>
                {quizQuestions.length === 0 ? (
                  <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-xl border border-dashed border-slate-200">
                    No questions attached yet. Link matching items from the Question Bank below.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {quizQuestions.map((q, idx) => (
                      <div key={q._id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm">
                        <span className="truncate flex-1 font-medium text-slate-800">
                          {idx + 1}. {q.questionText || q.content?.text}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(q._id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          title="Remove from quiz"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Available from Question Bank
                </h3>
                {bankQuestions.length === 0 ? (
                  <p className="text-sm text-slate-500">No matching questions in bank yet.</p>
                ) : (
                  <div className="space-y-2">
                    {bankQuestions.map((bq) => {
                      const alreadyLinked = quizQuestions.some((q) => q._id === bq._id);
                      return (
                        <div key={bq._id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 text-sm">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-slate-900 truncate">{bq.questionText || bq.content?.text}</p>
                            <p className="text-[11px] text-slate-500">
                              {[bq.board, bq.classLevel ? `Class ${bq.classLevel}` : '', bq.subject, bq.chapter, bq.difficulty]
                                .filter(Boolean)
                                .join(' • ')}
                            </p>
                          </div>
                          {alreadyLinked ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                              <FiCheckCircle /> Added
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={linkingBusy}
                              onClick={() => handleLinkBankQuestion(bq._id)}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-50"
                            >
                              + Link
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Analytics Modal */}
      {analyticsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="font-extrabold text-lg text-slate-900">Quiz Analytics</h2>
                <p className="text-xs text-slate-500">{analyticsModal.quiz.title}</p>
              </div>
              <button type="button" onClick={() => setAnalyticsModal(null)} className="p-1.5 text-slate-400 hover:text-slate-700">
                <FiX size={20} />
              </button>
            </div>

            {analyticsLoading ? (
              <p className="text-sm text-slate-500 text-center py-6">Loading cohort analytics...</p>
            ) : analyticsModal.error ? (
              <p className="text-sm text-rose-600 bg-rose-50 p-4 rounded-xl">{analyticsModal.error}</p>
            ) : (
              <div className="space-y-5">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-indigo-50 p-4 rounded-xl">
                    <p className="text-2xl font-black text-indigo-700">{analyticsModal.data?.totalAttempts ?? 0}</p>
                    <p className="text-xs font-bold text-indigo-600 uppercase">Attempts</p>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-xl">
                    <p className="text-2xl font-black text-emerald-700">
                      {Math.round(Number(analyticsModal.data?.averagePercentage ?? analyticsModal.data?.averageScore ?? 0))}%
                    </p>
                    <p className="text-xs font-bold text-emerald-600 uppercase">Avg Score</p>
                  </div>
                  <div className="bg-amber-50 p-4 rounded-xl">
                    <p className="text-2xl font-black text-amber-700">
                      {Math.round(Number(analyticsModal.data?.passRate ?? 0))}%
                    </p>
                    <p className="text-xs font-bold text-amber-600 uppercase">Pass Rate</p>
                  </div>
                </div>

                {Array.isArray(analyticsModal.data?.attempts) && analyticsModal.data.attempts.length > 0 && (
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                        <tr>
                          <th className="p-3">Student</th>
                          <th className="p-3">Score</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {analyticsModal.data.attempts.map((a) => (
                          <tr key={a._id}>
                            <td className="p-3 font-semibold text-slate-900">
                              {a.student?.fullName || a.student?.name || a.studentRef?.name || 'Student'}
                            </td>
                            <td className="p-3 font-bold">{Math.round(Number(a.percentage || 0))}%</td>
                            <td className="p-3">{a.passed ? 'Passed' : 'Failed'}</td>
                            <td className="p-3 text-slate-500">{a.createdAt ? new Date(a.createdAt).toLocaleDateString() : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherQuizDashboard;
