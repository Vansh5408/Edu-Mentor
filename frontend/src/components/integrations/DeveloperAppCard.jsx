import React from 'react';
import { Terminal, Settings, Activity } from 'lucide-react';

const DeveloperAppCard = ({ app }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col h-full hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center text-gray-500">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
              {app.name}
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full font-medium ${
                app.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
                {app.status}
              </span>
            </h3>
            <p className="text-sm text-gray-500 font-mono mt-1">ID: {app.clientId.substring(0, 16)}...</p>
          </div>
        </div>
      </div>
      
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 flex-1">
        {app.description || 'No description provided.'}
      </p>
      
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100 dark:border-gray-700">
        <button className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-xl transition-colors">
          <Settings className="w-4 h-4" />
          <span>Configure</span>
        </button>
        <button className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-xl transition-colors">
          <Activity className="w-4 h-4" />
          <span>Analytics</span>
        </button>
      </div>
    </div>
  );
};

export default DeveloperAppCard;
