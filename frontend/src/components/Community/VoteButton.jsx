import React from 'react';
import { FiArrowUp, FiArrowDown } from 'react-icons/fi';
import { useCommunity } from '../../context/CommunityContext';

const toCount = (value) => (Array.isArray(value) ? value.length : Number(value) || 0);

const VoteButton = ({ entityId, entityType, upvotes = 0, downvotes = 0, userVoteType, className = '' }) => {
  const { toggleVote } = useCommunity();
  const score = toCount(upvotes) - toCount(downvotes);

  const handleVote = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    toggleVote(entityId, entityType, type);
  };

  return (
    <div className={`flex flex-col items-center bg-gray-50 dark:bg-gray-800 rounded-lg p-1 ${className}`}>
      <button 
        onClick={(e) => handleVote(e, 'upvote')}
        className={`p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors ${userVoteType === 'upvote' ? 'text-blue-600' : 'text-gray-400'}`}
      >
        <FiArrowUp className="text-xl" />
      </button>
      <span className={`text-sm font-bold my-1 ${score > 0 ? 'text-green-600' : score < 0 ? 'text-red-500' : 'text-gray-500'}`}>
        {score}
      </span>
      <button 
        onClick={(e) => handleVote(e, 'downvote')}
        className={`p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors ${userVoteType === 'downvote' ? 'text-blue-600' : 'text-gray-400'}`}
      >
        <FiArrowDown className="text-xl" />
      </button>
    </div>
  );
};

export default VoteButton;
