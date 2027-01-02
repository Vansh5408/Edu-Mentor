import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import {
  FiCheckCircle, FiXCircle, FiMinusCircle, FiClock, FiTarget, FiAward,
  FiRotateCcw, FiHome, FiBookOpen, FiAlertCircle,
} from 'react-icons/fi';
import { quizApi } from '../services/quizApi';
import Button from '../../../components/Button/Button';

const normalizeBreakdown = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((item) => ({
      name: item.name || item.topic || item.chapter || item.difficulty || item._id || 'Item',
      accuracy: Math.round(Number(item.accuracy ?? item.percentage ?? 0)),
      correct: Number(item.correct ?? 0),
      total: Number(item.total ?? 0),
    }));
  }
  if (typeof raw === 'object') {
    return Object.entries(raw).map(([key, val]) => ({
      name: key,
      accuracy: Math.round(
        Number(
          val?.accuracy ??
            val?.percentage ??
            (val?.total > 0 ? (val.correct / val.total) * 100 : 0)
        )
      ),
      correct: Number(val?.correct ?? 0),
      total: Number(val?.total ?? 0),
    }));
  }
  return [];
};

const getAccuracyColor = (val) => {
  if (val >= 75) return '#10b981';
  if (val >= 45) return '#f59e0b';
  return '#f43f5e';
};

const formatDuration = (secs) => {
  const safe = Math.max(0, Math.floor(Number(secs) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}m ${s}s`;
};

const QuizResultPage = () => {
  const { attemptId, quizId } = useParams();
  const location = useLocation();
  const [result, setResult] = useState(location.state?.result || null);
  const [loading, setLoading] = useState(!location.state?.result);
  const [error, setError] = useState('');
  const [reviewFilter, setReviewFilter] = useState('all');

  useEffect(() => {
    const stateResult = location.state?.result;
    const matchesRoute = stateResult && (
      (attemptId && stateResult.attemptId === attemptId) ||
      (!attemptId && quizId && String(stateResult.quizRef || '') === String(quizId))
    );
    if (matchesRoute) {
      setResult(stateResult);
      setError('');
      setLoading(false);
      return;
    }

    let active = true;
    const fetchResult = async () => {
      setResult(null);
      setLoading(true);
      setError('');
      try {
        const res = attemptId
          ? await quizApi.getAttemptResult(attemptId)
          : await quizApi.getQuizResult(quizId);
        if (active) setResult(res?.data?.data ?? null);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Result not found or still processing.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchResult();
    return () => { active = false; };
  }, [attemptId, quizId, location.state]);

  const topicData = useMemo(() => normalizeBreakdown(result?.topicBreakdown), [result]);
  const difficultyData = useMemo(() => normalizeBreakdown(result?.difficultyBreakdown), [result]);

  const reviewItems = useMemo(() => {
    const items = (Array.isArray(result?.review) ? result.review : []).map((item, idx) => ({
      ...item,
      originalNumber: idx + 1,
    }));
    if (reviewFilter === 'correct') return items.filter((r) => r.isCorrect);
    if (reviewFilter === 'wrong') return items.filter((r) => !r.isCorrect && !r.isSkipped);
    if (reviewFilter === 'skipped') return items.filter((r) => r.isSkipped);
    return items;
  }, [result, reviewFilter]);

  if (loading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center min-h-[55vh] gap-3 text-slate-500">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-sm font-medium">Analyzing your performance &amp; loading solutions...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="max-w-lg mx-auto p-8 mt-14 bg-white rounded-2xl border border-slate-200 text-center space-y-4">
        <FiAlertCircle className="mx-auto text-4xl text-amber-500" />
        <h2 className="text-xl font-bold text-slate-900">Result Not Available</h2>
        <p className="text-sm text-slate-500">{error || 'This result could not be found.'}</p>
        <div className="flex justify-center gap-3">
          <Link to="/student/quizzes"><Button>Back to Test Engine</Button></Link>
          <Link to="/student/dashboard"><Button variant="secondary">Dashboard</Button></Link>
        </div>
      </div>
    );
  }

  const percentage = Math.round(Number(result.percentage || 0));
  const accuracy = Math.round(Number(result.accuracy || 0));
  const passed = Boolean(result.passed);
  const allReviews = Array.isArray(result.review) ? result.review : [];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto pb-20 space-y-7">
      {/* Score Hero Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div
          className={`p-7 sm:p-9 text-white ${
            passed
              ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700'
              : 'bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950'
          }`}
        >
          <div className="flex flex-col md:flex-row items-center gap-7">
            <div className="w-32 h-32 rounded-full bg-white/15 border-4 border-white/60 flex flex-col items-center justify-center shrink-0 shadow-inner">
              <span className="text-4xl font-black leading-none">{percentage}%</span>
              <span className="text-[11px] font-bold uppercase tracking-wider mt-1 text-white/85">Score</span>
            </div>

            <div className="text-center md:text-left flex-1">
              <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-2.5">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold">
                  {passed ? 'Passed' : 'Keep Practicing'}
                </span>
                {result.board && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-bold">{result.board}</span>
                )}
                {result.classLevel && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-bold">Class {result.classLevel}</span>
                )}
                {result.subject && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-bold">{result.subject}</span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black mb-1">
                {result.title || 'Practice Test Result'}
              </h1>
              <p className="text-sm text-white/85">
                You scored <strong>{result.marks ?? 0}</strong> out of <strong>{result.maximumMarks ?? 0}</strong> marks
                {result.chapter ? ` • ${result.chapter}` : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Stat Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          <div className="p-4 text-center">
            <FiTarget className="mx-auto text-indigo-600 mb-1" />
            <p className="text-[11px] font-bold text-slate-400 uppercase">Accuracy</p>
            <p className="text-lg font-black text-slate-900">{accuracy}%</p>
          </div>
          <div className="p-4 text-center">
            <FiCheckCircle className="mx-auto text-emerald-600 mb-1" />
            <p className="text-[11px] font-bold text-slate-400 uppercase">Correct</p>
            <p className="text-lg font-black text-emerald-700">{result.correctAnswers ?? 0}</p>
          </div>
          <div className="p-4 text-center">
            <FiXCircle className="mx-auto text-rose-600 mb-1" />
            <p className="text-[11px] font-bold text-slate-400 uppercase">Wrong</p>
            <p className="text-lg font-black text-rose-700">{result.wrongAnswers ?? 0}</p>
          </div>
          <div className="p-4 text-center">
            <FiMinusCircle className="mx-auto text-slate-400 mb-1" />
            <p className="text-[11px] font-bold text-slate-400 uppercase">Skipped</p>
            <p className="text-lg font-black text-slate-700">{result.skipped ?? 0}</p>
          </div>
          <div className="p-4 text-center col-span-2 sm:col-span-1">
            <FiClock className="mx-auto text-amber-600 mb-1" />
            <p className="text-[11px] font-bold text-slate-400 uppercase">Time Taken</p>
            <p className="text-lg font-black text-slate-900">{formatDuration(result.timeTaken)}</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 justify-center">
        <Link to="/student/quizzes">
          <Button className="px-5 py-2.5 text-sm font-bold">
            <FiRotateCcw /> Take Another Test
          </Button>
        </Link>
        <Link to="/student/quizzes?tab=history">
          <Button variant="secondary" className="px-5 py-2.5 text-sm font-bold">
            <FiAward /> Attempt History
          </Button>
        </Link>
        <Link to="/student/dashboard">
          <Button variant="secondary" className="px-5 py-2.5 text-sm font-bold">
            <FiHome /> Back to Dashboard
          </Button>
        </Link>
      </div>

      {/* Recharts Breakdown */}
      {(topicData.length > 0 || difficultyData.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {topicData.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-base font-extrabold text-slate-900 mb-4">Chapter / Topic Accuracy (%)</h2>
              <div className="w-full h-60 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topicData} margin={{ top: 8, right: 10, left: -18, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} interval={0} angle={-15} textAnchor="end" />
                    <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip
                      formatter={(val, _name, item) => [`${val}% (${item?.payload?.correct ?? 0}/${item?.payload?.total ?? 0})`, 'Accuracy']}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                    />
                    <Bar dataKey="accuracy" radius={[6, 6, 0, 0]} maxBarSize={44}>
                      {topicData.map((entry, idx) => (
                        <Cell key={`topic-${idx}`} fill={getAccuracyColor(entry.accuracy)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {difficultyData.length > 0 && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-base font-extrabold text-slate-900 mb-4">Difficulty Accuracy (%)</h2>
              <div className="w-full h-60 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={difficultyData} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip
                      formatter={(val, _name, item) => [`${val}% (${item?.payload?.correct ?? 0}/${item?.payload?.total ?? 0})`, 'Accuracy']}
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                    />
                    <Bar dataKey="accuracy" radius={[6, 6, 0, 0]} maxBarSize={52}>
                      {difficultyData.map((entry, idx) => (
                        <Cell key={`diff-${idx}`} fill={getAccuracyColor(entry.accuracy)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Question-by-Question Review & Solutions */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FiBookOpen className="text-indigo-600 text-xl" />
            <h2 className="text-xl font-extrabold text-slate-900">Detailed Solutions Review</h2>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
            {[
              { id: 'all', label: `All (${allReviews.length})` },
              { id: 'correct', label: `Correct (${result.correctAnswers ?? 0})` },
              { id: 'wrong', label: `Wrong (${result.wrongAnswers ?? 0})` },
              { id: 'skipped', label: `Skipped (${result.skipped ?? 0})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  reviewFilter === tab.id ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {reviewItems.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            No questions in this filter category.
          </div>
        ) : (
          <div className="space-y-5">
            {reviewItems.map((item, idx) => {
              const statusBadge = item.isSkipped
                ? { text: 'Skipped', cls: 'bg-slate-100 text-slate-600' }
                : item.isCorrect
                  ? { text: 'Correct', cls: 'bg-emerald-100 text-emerald-700' }
                  : { text: 'Incorrect', cls: 'bg-rose-100 text-rose-700' };

              return (
                <div
                  key={item.questionId || idx}
                  className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${
                    item.isSkipped
                      ? 'border-slate-200 bg-slate-50/40'
                      : item.isCorrect
                        ? 'border-emerald-200 bg-emerald-50/20'
                        : 'border-rose-200 bg-rose-50/20'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black px-2.5 py-1 rounded-full bg-slate-900 text-white">
                        Q{item.originalNumber ?? idx + 1}
                      </span>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statusBadge.cls}`}>
                        {statusBadge.text}
                      </span>
                      {item.chapter && (
                        <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                          {item.chapter}
                        </span>
                      )}
                      {item.difficulty && (
                        <span className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                          {item.difficulty}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      Marks:{' '}
                      {typeof item.marksAwarded === 'number'
                        ? item.marksAwarded
                        : item.isCorrect
                          ? (item.marks || 1)
                          : item.isSkipped
                            ? 0
                            : result?.negativeMarking
                              ? -(Number(result?.negativeMarksPerQuestion) || 0)
                              : 0}{' '}
                      / {item.marks || 1}
                    </span>
                  </div>

                  <p className="font-bold text-slate-900 text-base whitespace-pre-wrap">{item.questionText}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(item.options || []).map((opt, optIdx) => {
                      const optId = opt._id ?? opt.id;
                      const isCorrectOpt = Boolean(opt.isCorrect) ||
                        (Array.isArray(item.correctOptionIds) && item.correctOptionIds.includes(optId)) ||
                        (item.correctAnswerText && opt.text === item.correctAnswerText);
                      const isUserSelected =
                        (Array.isArray(item.selectedOptionIds) && item.selectedOptionIds.includes(optId)) ||
                        (item.selectedAnswerText && opt.text === item.selectedAnswerText);

                      let boxCls = 'border-slate-200 bg-white text-slate-700';
                      if (isCorrectOpt) boxCls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                      else if (isUserSelected && !isCorrectOpt) boxCls = 'border-rose-400 bg-rose-50 text-rose-900 font-semibold';

                      return (
                        <div key={optId || optIdx} className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-sm ${boxCls}`}>
                          <span className="flex items-center gap-2">
                            <span className="font-black text-xs">{String.fromCharCode(65 + optIdx)}.</span>
                            <span>{opt.text}</span>
                          </span>
                          <span className="flex items-center gap-1 shrink-0 text-[10px] font-bold uppercase">
                            {isUserSelected && (
                              <span className={isCorrectOpt ? 'text-emerald-700' : 'text-rose-700'}>Your Pick</span>
                            )}
                            {isCorrectOpt && <FiCheckCircle className="text-emerald-600 text-base" />}
                            {isUserSelected && !isCorrectOpt && <FiXCircle className="text-rose-600 text-base" />}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {item.explanation && (
                    <div className="bg-indigo-50/80 border border-indigo-100 rounded-xl p-4">
                      <p className="text-[11px] font-black uppercase tracking-wider text-indigo-700 mb-1">
                        Explanation / Solution
                      </p>
                      <p className="text-sm text-indigo-950 leading-relaxed">{item.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizResultPage;
