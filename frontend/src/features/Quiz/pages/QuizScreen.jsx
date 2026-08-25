import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuiz } from '../contexts/QuizContext';
import Button from '../../../components/Button/Button';

const formatTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const QuizScreen = () => {
  const navigate = useNavigate();
  const { 
    attempt, questions, currentQuestionIndex, answers, markedForReview, visitedQuestions, timeRemaining,
    selectAnswer, toggleReviewMark, goToQuestion, submitQuiz
  } = useQuiz();

  useEffect(() => {
    if (!attempt || attempt.status === 'Submitted' || attempt.status === 'Auto-Submitted') {
      if(attempt) navigate(`/student/quiz/${attempt.quizRef}/result`);
    }
  }, [attempt, navigate]);

  if (!attempt || questions.length === 0) return <div className="p-8">Initializing...</div>;

  const currentQ = questions[currentQuestionIndex];
  const selectedOptions = answers[currentQ._id] || [];
  const isMulti = currentQ.questionType === 'Multiple Correct MCQ';

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) goToQuestion(currentQuestionIndex + 1);
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) goToQuestion(currentQuestionIndex - 1);
  };

  const handleSubmit = async () => {
    if(window.confirm('Are you sure you want to submit your quiz? You cannot undo this.')) {
      await submitQuiz();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      
      {}
      <main className="flex-1 flex flex-col p-8 overflow-y-auto">
        <div className="flex justify-between items-center mb-8 border-b pb-4">
          <h2 className="text-xl font-bold text-gray-900">Question {currentQuestionIndex + 1} of {questions.length}</h2>
          <div className="flex items-center gap-4">
            <div className={`px-4 py-2 rounded-lg font-bold font-mono text-lg ${timeRemaining < 300 ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-800'}`}>
              Time Left: {formatTime(timeRemaining)}
            </div>
          </div>
        </div>

        <div className="flex-1 max-w-3xl">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
            <p className="text-lg text-gray-800 mb-6 font-medium whitespace-pre-wrap">{currentQ.questionText}</p>
            
            <div className="space-y-3">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOptions.includes(opt._id);
                return (
                  <label 
                    key={opt._id} 
                    className={`flex items-center gap-4 p-4 border rounded-xl cursor-pointer transition-all ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}
                  >
                    <input 
                      type={isMulti ? "checkbox" : "radio"} 
                      name={`q-${currentQ._id}`}
                      checked={isSelected}
                      onChange={() => selectAnswer(currentQ._id, opt._id, isMulti)}
                      className="w-5 h-5 text-blue-600"
                    />
                    <span className="text-gray-700">{opt.text}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-auto pt-6 flex justify-between border-t max-w-3xl">
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handlePrev} disabled={currentQuestionIndex === 0}>Previous</Button>
            <Button onClick={handleNext} disabled={currentQuestionIndex === questions.length - 1}>Next</Button>
          </div>
          <Button 
            variant="secondary" 
            onClick={() => toggleReviewMark(currentQ._id)}
            className={markedForReview.includes(currentQ._id) ? 'bg-yellow-100 border-yellow-300 text-yellow-800' : ''}
          >
            {markedForReview.includes(currentQ._id) ? 'Unmark Review' : 'Mark for Review'}
          </Button>
        </div>
      </main>

      {}
      <aside className="w-80 bg-white border-l border-gray-200 flex flex-col shadow-[-4px_0_15px_rgba(0,0,0,0.02)]">
        <div className="p-6 border-b">
          <h3 className="font-bold text-gray-900 mb-4">Question Palette</h3>
          <div className="grid grid-cols-2 gap-y-2 text-xs text-gray-600">
            <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-green-500"></div> Answered</div>
            <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-gray-200 border border-gray-300"></div> Not Visited</div>
            <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-red-400"></div> Not Answered</div>
            <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-yellow-400"></div> Marked</div>
          </div>
        </div>
        
        <div className="p-6 flex-1 overflow-y-auto">
          <div className="grid grid-cols-5 gap-3">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentQuestionIndex;
              const hasAnswer = (answers[q._id] && answers[q._id].length > 0);
              const isMarked = markedForReview.includes(q._id);
              const isVisited = visitedQuestions.includes(q._id);

              let bgColor = 'bg-white border-gray-300 text-gray-500';
              if (isMarked) bgColor = 'bg-yellow-400 border-yellow-500 text-yellow-900';
              else if (hasAnswer) bgColor = 'bg-green-500 border-green-600 text-white';
              else if (isVisited) bgColor = 'bg-red-400 border-red-500 text-white';

              if (isCurrent) bgColor += ' ring-2 ring-offset-2 ring-blue-500';

              return (
                <button 
                  key={q._id}
                  onClick={() => goToQuestion(idx)}
                  className={`w-10 h-10 rounded-full border flex items-center justify-center text-sm font-bold transition-all ${bgColor}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-6 border-t bg-gray-50">
          <Button className="w-full bg-green-600 hover:bg-green-700 text-white shadow-lg" onClick={handleSubmit}>
            Submit Quiz
          </Button>
        </div>
      </aside>
    </div>
  );
};

export default QuizScreen;
