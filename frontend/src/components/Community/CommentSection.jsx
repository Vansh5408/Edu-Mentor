import React from 'react';

const CommentSection = ({ entityId, entityType }) => {
  
  return (
    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 ml-12">
      <div className="space-y-4 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600"></div>
          <div>
            <div className="text-sm">
              <span className="font-semibold text-gray-800 dark:text-gray-200">Jane Smith</span>
              <span className="text-gray-500 ml-2">Thanks for this detailed explanation!</span>
            </div>
            <span className="text-xs text-gray-400">2 hours ago</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <input 
          type="text" 
          placeholder="Add a comment..." 
          className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded text-sm p-2 focus:ring-1 focus:ring-blue-500"
        />
        <button className="text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded">
          Post
        </button>
      </div>
    </div>
  );
};

export default CommentSection;
