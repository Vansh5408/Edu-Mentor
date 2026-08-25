import React from 'react';
import { Link } from 'react-router-dom';
import { FiMessageSquare, FiEye, FiCheck } from 'react-icons/fi';
import VoteButton from './VoteButton';

const PostCard = ({ post }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 hover:shadow-md transition-shadow flex gap-4">
      {}
      <VoteButton 
        entityId={post._id} 
        entityType="DiscussionPost" 
        upvotes={post.upvotes} 
        downvotes={post.downvotes} 
      />
      
      {}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs font-semibold">
              {post.category}
            </span>
            {post.subject && (
              <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded text-xs font-medium">
                {post.subject}
              </span>
            )}
            {post.isSolved && (
              <span className="flex items-center gap-1 bg-green-50 dark:bg-green-900/20 text-green-600 px-2 py-1 rounded text-xs font-semibold">
                <FiCheck /> Solved
              </span>
            )}
          </div>
          
          <Link to={`/community/post/${post._id}`} className="block">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white hover:text-blue-600 transition-colors mb-2 line-clamp-2">
              {post.title}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
              {post.content}
            </p>
          </Link>
          
          {post.tags && post.tags.length > 0 && (
            <div className="flex gap-2 mb-4">
              {post.tags.map((tag, idx) => (
                <span key={idx} className="text-xs text-blue-500 bg-blue-50/50 dark:bg-blue-900/10 px-2 py-0.5 rounded">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 mt-4 border-t border-gray-50 dark:border-gray-700 pt-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 overflow-hidden">
              {post.author?.profilePicture ? (
                <img src={post.author.profilePicture} alt={post.author?.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500 font-bold">
                  {post.author?.name?.charAt(0) || 'U'}
                </div>
              )}
            </div>
            <span className="font-medium">{post.author?.name || 'Anonymous'}</span>
            <span className="text-gray-400">•</span>
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5" title="Views">
              <FiEye />
              <span>{post.views}</span>
            </div>
            <div className={`flex items-center gap-1.5 ${post.answerCount > 0 ? 'text-blue-500 font-medium' : ''}`} title="Answers">
              <FiMessageSquare />
              <span>{post.answerCount} answers</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
