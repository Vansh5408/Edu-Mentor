import React from 'react';
import { Link } from 'react-router-dom';
import { FiClock, FiTarget } from 'react-icons/fi';

const QuizResultCard = ({ title, subject, score, total, percentage, date, to }) => {
  const computedPct = typeof percentage === 'number'
    ? Math.round(percentage)
    : total > 0
      ? Math.round((score / total) * 100)
      : 0;

  let color = 'text-emerald-700 bg-emerald-50 border-emerald-100';
  if (computedPct < 50) color = 'text-rose-700 bg-rose-50 border-rose-100';
  else if (computedPct < 75) color = 'text-amber-700 bg-amber-50 border-amber-100';

  const cardBody = (
    <div className="p-4 border border-slate-200/80 rounded-xl flex items-center justify-between hover:border-indigo-300 hover:shadow-xs transition-all bg-white">
      <div className="min-w-0 pr-3">
        <h4 className="font-bold text-slate-900 text-sm mb-1.5 truncate">{title}</h4>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {subject && <span className="font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">{subject}</span>}
          {date && (
            <span className="flex items-center gap-1">
              <FiClock className="text-[11px]" /> {date}
            </span>
          )}
        </div>
      </div>

      <div className={`flex flex-col items-center px-3.5 py-2 rounded-xl border shrink-0 ${color}`}>
        <span className="font-black text-base leading-none">
          {typeof score === 'number' && total > 0 ? `${score}/${total}` : `${computedPct}%`}
        </span>
        <span className="text-[10px] uppercase font-bold tracking-wider mt-1 flex items-center gap-1">
          <FiTarget /> {computedPct}%
        </span>
      </div>
    </div>
  );

  return to ? <Link to={to} className="block">{cardBody}</Link> : cardBody;
};

export default QuizResultCard;
