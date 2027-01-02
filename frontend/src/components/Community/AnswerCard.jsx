import React from 'react';
import VoteButton from './VoteButton';
import TeacherBadge from './TeacherBadge';
import { FiCheck } from 'react-icons/fi';
import { useCommunity } from '../../context/CommunityContext';
import { useAuth } from '../../contexts/AuthContext'; 

const AnswerCard = ({ answer, postAuthorId, isPostSolved }) => {
  const { markAnswerAccepted } = useCommunity();
  const { user } = useAuth(); 
  const currentUserId = user?._id || user?.id;
  const isPostAuthor = Boolean(currentUserId && postAuthorId && String(currentUserId) === String(postAuthorId));
  const created = answer?.createdAt ? new Date(answer.createdAt) : null;
  const dateText = created && !Number.isNaN(created.getTime()) ? created.toLocaleDateString() : 'Unknown date';
  const lines = String(answer?.content || '').split('\n');

  return (
    <div className={`p-6 rounded-xl border ${answer?.isAccepted ? 'bg-green-50/30 dark:bg-green-900/10 border-green-200 dark:border-green-800' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'} mb-4 shadow-sm`}>
      <div className="flex gap-4">
        {}
        <VoteButton 
          entityId={answer?._id} 
          entityType="Answer" 
          upvotes={answer?.upvotes} 
          downvotes={answer?.downvotes} 
        />
        
        {}
        <div className="flex-1">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600 overflow-hidden">
                {answer?.author?.profilePicture ? (
                  <img src={answer.author.profilePicture} alt="User" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold">
                    {answer?.author?.name?.charAt(0) || answer?.author?.fullName?.charAt(0) || 'A'}
                  </div>
                )}
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  {answer?.author?.name || answer?.author?.fullName || 'Anonymous'} 
                  {answer?.isTeacherAnswer && <TeacherBadge />}
                </span>
                <span className="text-xs">Answered on {dateText}</span>
              </div>
            </div>

            {}
            {answer?.isAccepted ? (
              <div className="flex items-center gap-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-1 rounded-full text-sm font-bold border border-green-200 dark:border-green-800">
                <FiCheck className="text-lg" />
                Accepted Answer
              </div>
            ) : isPostAuthor && !isPostSolved && (
              <button 
                onClick={() => markAnswerAccepted(answer?.post, answer?._id)}
                className="flex items-center gap-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-gray-700 px-3 py-1 rounded-full text-sm font-medium transition-colors"
              >
                <FiCheck /> Mark as Accepted
              </button>
            )}
          </div>

          <div className="prose dark:prose-invert max-w-none text-gray-800 dark:text-gray-200">
            {lines.map((line, i) => <p key={i} className="mb-2">{line}</p>)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnswerCard;
