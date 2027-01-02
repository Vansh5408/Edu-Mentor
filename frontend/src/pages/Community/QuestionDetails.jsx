import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useCommunity } from '../../context/CommunityContext';
import AnswerCard from '../../components/Community/AnswerCard';
import AIAnswerCard from '../../components/Community/AIAnswerCard';
import VoteButton from '../../components/Community/VoteButton';
import { FiMessageCircle, FiCpu, FiLoader, FiCheck } from 'react-icons/fi';

const QuestionDetails = () => {
  const { id } = useParams();
  const { fetchPostDetails, currentPost, loading, addPostAnswer, requestAIAssistance } = useCommunity();
  const [newAnswer, setNewAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    fetchPostDetails(id);
  }, [id, fetchPostDetails]);

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!newAnswer.trim()) return;
    
    setSubmitting(true);
    try {
      const success = await addPostAnswer(id, { content: newAnswer });
      if (success) setNewAnswer('');
    } catch (err) {
      console.error('Failed to submit answer:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAskAI = async () => {
    setAiLoading(true);
    try {
      await requestAIAssistance(id);
    } catch (err) {
      console.error('Failed to ask AI:', err);
    } finally {
      setAiLoading(false);
    }
  };

  if (loading && !currentPost) {
    return <div className="flex justify-center py-20"><FiLoader className="animate-spin text-4xl text-blue-500" /></div>;
  }

  if (!currentPost?.post) return <div className="text-center py-20 text-xl font-bold">Post not found</div>;

  const { post } = currentPost;
  const answers = Array.isArray(currentPost.answers) ? currentPost.answers : [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Post Details */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 md:p-8 mb-8">
          <div className="flex gap-4 sm:gap-6">
            <VoteButton 
              entityId={post._id} 
              entityType="DiscussionPost" 
              upvotes={post.upvotes} 
              downvotes={post.downvotes} 
              className="mt-2"
            />
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded text-xs font-semibold">{post.category}</span>
                {post.isSolved && <span className="flex items-center gap-1 bg-green-50 text-green-600 px-2 py-1 rounded text-xs font-semibold"><FiCheck /> Solved</span>}
                <span className="text-gray-400 text-xs">Asked {new Date(post.createdAt).toLocaleString()}</span>
              </div>
              
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">
                {post.title}
              </h1>
              
              <div className="prose dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 mb-6">
                {(post.content || '').split('\n').map((line, i) => <p key={i}>{line}</p>)}
              </div>
              
              {}
              <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center font-bold text-blue-600">
                    {post.author?.name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">{post.author?.name || 'Anonymous'}</p>
                  </div>
                </div>
                
                <button 
                  onClick={handleAskAI}
                  disabled={aiLoading}
                  className="flex items-center gap-2 text-purple-600 bg-purple-50 hover:bg-purple-100 px-4 py-2 rounded-lg font-medium transition-colors text-sm disabled:opacity-50"
                >
                  {aiLoading ? <FiLoader className="animate-spin" /> : <FiCpu />}
                  Ask AI Assistant
                </button>
              </div>
            </div>
          </div>
        </div>

        {}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <FiMessageCircle /> {answers.length} Answers
          </h2>
          
          <div className="space-y-6">
            {answers.map(answer => (
              answer.isAIAnswer ? (
                <AIAnswerCard key={answer._id} answer={answer} />
              ) : (
                <AnswerCard key={answer._id} answer={answer} postAuthorId={post.author?._id} isPostSolved={post.isSolved} />
              )
            ))}
          </div>
        </div>

        {}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 md:p-8">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Your Answer</h3>
          <form onSubmit={handleSubmitAnswer}>
            <textarea
              required
              rows="6"
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              placeholder="Write a detailed answer to help out..."
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 resize-y mb-4"
            ></textarea>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-8 rounded-lg shadow-sm transition-colors disabled:opacity-50"
              >
                {submitting ? 'Posting...' : 'Post Answer'}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};

export default QuestionDetails;
