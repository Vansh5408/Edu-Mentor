import React from 'react';
import { FiCpu } from 'react-icons/fi';
import VoteButton from './VoteButton';

const AIAnswerCard = ({ answer }) => {
  const created = answer?.createdAt ? new Date(answer.createdAt) : null;
  const dateText = created && !Number.isNaN(created.getTime()) ? created.toLocaleDateString() : 'Unknown date';
  const lines = String(answer?.content || '').split('\n');

  return (
    <div className="p-6 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-900/10 mb-4 shadow-sm relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      
      <div className="flex gap-4 relative z-10">
        <VoteButton 
          entityId={answer?._id} 
          entityType="Answer" 
          upvotes={answer?.upvotes} 
          downvotes={answer?.downvotes} 
          className="bg-white/50 dark:bg-gray-800/50"
        />
        
        <div className="flex-1">
          <div className="flex items-center gap-3 text-sm text-gray-500 mb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white">
              <FiCpu />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600 flex items-center gap-2">
                EduMentor AI Assistant
              </span>
              <span className="text-xs">Generated on {dateText}</span>
            </div>
          </div>

          <div className="prose dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 bg-white/40 dark:bg-gray-900/40 p-4 rounded-lg border border-purple-100 dark:border-purple-900/50">
            {lines.map((line, i) => (
              <p key={i} className="mb-2 leading-relaxed">{line}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAnswerCard;
