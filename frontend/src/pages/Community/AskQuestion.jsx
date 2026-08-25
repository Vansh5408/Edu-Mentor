import React from 'react';
import QuestionEditor from '../../components/Community/QuestionEditor';
import { FiHelpCircle } from 'react-icons/fi';

const AskQuestion = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <FiHelpCircle className="text-2xl" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Ask a Question</h1>
            <p className="text-gray-500">Get help from teachers and the community.</p>
          </div>
        </div>
        
        <div className="mb-8 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl text-yellow-800 dark:text-yellow-500 text-sm">
          <strong>Tips for a good question:</strong>
          <ul className="list-disc ml-5 mt-2 space-y-1">
            <li>Summarize your problem in a one-line title.</li>
            <li>Describe what you've tried so far.</li>
            <li>Add relevant tags to help others find your question.</li>
          </ul>
        </div>

        <QuestionEditor />
      </div>
    </div>
  );
};

export default AskQuestion;
