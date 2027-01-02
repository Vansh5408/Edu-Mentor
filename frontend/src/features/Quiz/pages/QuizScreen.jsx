import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FiClock, FiFlag, FiChevronLeft, FiChevronRight, FiCheckCircle,
  FiTrash2, FiGrid, FiX, FiAlertTriangle,
} from 'react-icons/fi';
import { useQuiz } from '../contexts/QuizContext';
import Button from '../../../components/Button/Button';

const formatTime = (seconds) => {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${h > 0 ? `${h}:` : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const QuizScreen = () => {
  const { attemptId, quizId } = useParams();
  const navigate = useNavigate();
  const {
    attempt, questions, currentQuestionIndex, answers, markedForReview,
    visitedQuestions, timeRemaining, loading, submitting, error, autoSaveError,
    loadAttempt, selectAnswer, clearResponse, toggleReviewMark, goToQuestion, submitQuiz,
  } = useQuiz();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const manualSubmitNavRef = useRef(false);
  const lastRequestedAttemptRef = useRef(null);

  // Recover attempt on refresh without loading an unrelated attempt for a different :quizId
  useEffect(() => {
    const activeId = attemptId || (!quizId && !attempt ? sessionStorage.getItem('edumentor_active_attempt_id') : null);
    if (!activeId) return;
    if (attempt?._id === activeId || lastRequestedAttemptRef.current === activeId) return;
    lastRequestedAttemptRef.current = activeId;
    loadAttempt(activeId).catch(() => {});
  }, [attemptId, quizId, attempt, loadAttempt]);

  // Redirect once submitted or auto-submitted (skip while manual submit navigates with result state)
  useEffect(() => {
    if (!attempt || manualSubmitNavRef.current) return;
    if (attempt.status === 'Submitted' || attempt.status === 'Auto-Submitted') {
      const target = attempt._id
        ? `/student/quiz/result/${attempt._id}`
        : `/student/quiz/${attempt.quizRef || quizId}/result`;
      navigate(target, { replace: true });
    }
  }, [attempt, navigate, quizId]);

  if (loading && (!attempt || questions.length === 0)) {
    return (
      <div className="h-[75vh] flex flex-col items-center justify-center gap-3 text-slate-600">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-sm font-medium">Loading your exam session...</p>
      </div>
    );
  }

  if (!attempt || questions.length === 0) {
    return (
      <div className="max-w-lg mx-auto mt-16 p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-4">
        <FiAlertTriangle className="mx-auto text-4xl text-amber-500" />
        <h2 className="text-xl font-bold text-slate-900">No Active Test Session</h2>
        <p className="text-sm text-slate-500">{error || 'Start a randomized test or select a quiz from the Test Engine Hub.'}</p>
        <Button onClick={() => navigate('/student/quizzes')}>Go to Test Engine Hub</Button>
      </div>
    );
  }

  const currentQ = questions[currentQuestionIndex];
  const currentQId = currentQ?._id || currentQ?.id;
  const selectedOptions = answers[currentQId] || [];
  const isMulti = currentQ?.questionType === 'Multiple Correct MCQ' || currentQ?.questionType === 'multiple_select';
  const isMarked = markedForReview.includes(currentQId);

  const answeredCount = questions.filter((q) => {
    const id = q._id || q.id;
    return Array.isArray(answers[id]) && answers[id].length > 0;
  }).length;
  const markedCount = markedForReview.length;
  const unansweredCount = questions.length - answeredCount;
  const progressPct = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0;

  const isLowTime = timeRemaining <= 60;
  const isWarningTime = timeRemaining > 60 && timeRemaining <= 300;

  const handleConfirmSubmit = async () => {
    setSubmitError('');
    manualSubmitNavRef.current = true;
    try {
      const result = await submitQuiz(false);
      setConfirmOpen(false);
      const targetId = result?.attemptId || attempt._id;
      const targetUrl = targetId
        ? `/student/quiz/result/${targetId}`
        : `/student/quiz/${attempt.quizRef || quizId}/result`;
      navigate(targetUrl, { state: { result }, replace: true });
    } catch (err) {
      manualSubmitNavRef.current = false;
      setSubmitError(err.response?.data?.message || 'Submission failed. Please retry.');
    }
  };

  const renderPaletteContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-slate-900">Question Palette</h3>
          <button
            type="button"
            className="lg:hidden p-1 text-slate-400 hover:text-slate-700"
            onClick={() => setPaletteOpen(false)}
            aria-label="Close question palette"
          >
            <FiX size={20} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px] font-medium text-slate-600">
          <div className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded bg-emerald-500 inline-block" /> Answered ({answeredCount})</div>
          <div className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded bg-amber-400 inline-block" /> Marked ({markedCount})</div>
          <div className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded bg-rose-400 inline-block" /> Unanswered</div>
          <div className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded bg-slate-200 border border-slate-300 inline-block" /> Not Visited</div>
        </div>
      </div>

      <div className="p-5 flex-1 overflow-y-auto">
        <div className="grid grid-cols-5 gap-2.5">
          {questions.map((q, idx) => {
            const qId = q._id || q.id;
            const isCurrent = idx === currentQuestionIndex;
            const hasAns = Array.isArray(answers[qId]) && answers[qId].length > 0;
            const qMarked = markedForReview.includes(qId);
            const qVisited = visitedQuestions.includes(qId);

            let cls = 'bg-white border-slate-300 text-slate-600 hover:border-indigo-400';
            if (hasAns && qMarked) cls = 'bg-purple-600 border-purple-700 text-white';
            else if (qMarked) cls = 'bg-amber-400 border-amber-500 text-amber-950';
            else if (hasAns) cls = 'bg-emerald-500 border-emerald-600 text-white';
            else if (qVisited) cls = 'bg-rose-400 border-rose-500 text-white';

            if (isCurrent) cls += ' ring-2 ring-offset-2 ring-indigo-600 scale-105';

            return (
              <button
                key={qId || idx}
                type="button"
                onClick={() => {
                  goToQuestion(idx);
                  setPaletteOpen(false);
                }}
                className={`w-10 h-10 rounded-xl border text-sm font-bold flex items-center justify-center transition-all cursor-pointer ${cls}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-5 border-t border-slate-100 bg-slate-50 space-y-2">
        <div className="flex justify-between text-xs font-semibold text-slate-500">
          <span>Progress</span>
          <span>{answeredCount}/{questions.length} ({progressPct}%)</span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-3">
          <div className="h-full bg-emerald-500 transition-all" style={{ width: `${progressPct}%` }} />
        </div>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer"
        >
          Submit Test
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)] bg-slate-50 overflow-hidden">
      {/* Main Exam Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h1 className="font-extrabold text-slate-900 text-sm sm:text-base truncate">
              {attempt.title || 'Practice Assessment'}
            </h1>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 mt-0.5">
              {attempt.board && <span>{attempt.board}</span>}
              {attempt.classLevel && <span>• Class {attempt.classLevel}</span>}
              {attempt.subject && <span>• {attempt.subject}</span>}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono font-black text-sm sm:text-base border ${
                isLowTime
                  ? 'bg-rose-100 text-rose-700 border-rose-300 animate-pulse'
                  : isWarningTime
                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                    : 'bg-slate-900 text-white border-slate-900'
              }`}
            >
              <FiClock />
              {formatTime(timeRemaining)}
            </div>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 bg-white text-slate-700"
              aria-label="Open question palette"
            >
              <FiGrid size={18} />
            </button>
          </div>
        </header>

        {/* Progress Bar */}
        <div className="w-full h-1 bg-slate-200 shrink-0">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Question Card */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-3xl mx-auto space-y-5">
            {autoSaveError && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-2.5 rounded-xl text-xs font-medium">
                {autoSaveError}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-extrabold">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>
                {currentQ?.difficulty && (
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      String(currentQ.difficulty).toLowerCase() === 'hard'
                        ? 'bg-rose-100 text-rose-700'
                        : String(currentQ.difficulty).toLowerCase() === 'easy'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {currentQ.difficulty}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-slate-500">
                +{currentQ?.marks || 1} mark{(currentQ?.marks || 1) > 1 ? 's' : ''}
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              {currentQ?.chapter && (
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  {currentQ.chapter}
                </p>
              )}

              <p className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed whitespace-pre-wrap">
                {currentQ?.questionText}
              </p>

              <div className="space-y-3">
                {(currentQ?.options || []).map((opt, idx) => {
                  const hasExplicitId = opt && typeof opt === 'object' && (opt._id ?? opt.id) !== undefined && (opt._id ?? opt.id) !== null;
                  const optId = hasExplicitId ? (opt._id ?? opt.id) : (typeof opt === 'string' ? opt : opt?.text ?? String(idx));
                  const optText = typeof opt === 'string' ? opt : opt?.text;
                  const isSelected = hasExplicitId
                    ? selectedOptions.includes(optId)
                    : selectedOptions.includes(optText);
                  const letter = String.fromCharCode(65 + idx);

                  return (
                    <button
                      key={optId}
                      type="button"
                      onClick={() => selectAnswer(currentQId, optId, isMulti)}
                      className={`w-full text-left flex items-center gap-4 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/70 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-sm shrink-0 transition-colors ${
                          isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className={`text-sm sm:text-base flex-1 ${isSelected ? 'font-bold text-indigo-950' : 'text-slate-700'}`}>
                        {optText}
                      </span>
                      {isSelected && <FiCheckCircle className="text-indigo-600 text-lg shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </main>

        {/* Bottom Action Bar */}
        <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 py-3.5 shrink-0">
          <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => goToQuestion(currentQuestionIndex - 1)}
                disabled={currentQuestionIndex === 0}
                className="text-sm"
              >
                <FiChevronLeft /> Prev
              </Button>
              <button
                type="button"
                onClick={() => toggleReviewMark(currentQId)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold border transition-colors ${
                  isMarked
                    ? 'bg-amber-100 border-amber-300 text-amber-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <FiFlag /> {isMarked ? 'Unmark' : 'Review'}
              </button>
              <button
                type="button"
                onClick={() => clearResponse(currentQId)}
                disabled={selectedOptions.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-500 hover:text-rose-600 disabled:opacity-40"
              >
                <FiTrash2 /> Clear
              </button>
            </div>

            <div className="flex items-center gap-2">
              {currentQuestionIndex < questions.length - 1 ? (
                <Button onClick={() => goToQuestion(currentQuestionIndex + 1)} className="text-sm">
                  Save &amp; Next <FiChevronRight />
                </Button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
                >
                  Review &amp; Submit
                </button>
              )}
            </div>
          </div>
        </footer>
      </div>

      {/* Desktop Palette */}
      <aside className="hidden lg:flex w-80 bg-white border-l border-slate-200 flex-col shrink-0">
        {renderPaletteContent()}
      </aside>

      {/* Mobile Palette Drawer */}
      {paletteOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setPaletteOpen(false)} />
          <aside className="relative w-80 max-w-full bg-white h-full shadow-2xl z-10">
            {renderPaletteContent()}
          </aside>
        </div>
      )}

      {/* Confirm Submit Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <h2 className="text-xl font-extrabold text-slate-900">Submit Test?</h2>
            <p className="text-sm text-slate-600">
              Once submitted, your answers will be scored and detailed solutions will be unlocked.
            </p>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                <p className="text-xl font-black text-emerald-700">{answeredCount}</p>
                <p className="text-[11px] font-bold text-emerald-600 uppercase">Answered</p>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-xl font-black text-amber-700">{markedCount}</p>
                <p className="text-[11px] font-bold text-amber-600 uppercase">Marked</p>
              </div>
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3">
                <p className="text-xl font-black text-rose-700">{unansweredCount}</p>
                <p className="text-[11px] font-bold text-rose-600 uppercase">Skipped</p>
              </div>
            </div>

            {submitError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg text-xs font-medium">
                {submitError}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setConfirmOpen(false)} disabled={submitting}>
                Keep Working
              </Button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizScreen;
