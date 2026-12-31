import React, { useState } from 'react';

const PromptManager = () => {
  const [template, setTemplate] = useState('You are a helpful AI Tutor. The student {{studentName}} is asking: {{question}}');

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Prompt Manager</h1>
        <p className="text-gray-500 mt-2">Version control and test your AI prompts safely before deploying to production.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col md:flex-row">
        
        {}
        <div className="w-full md:w-1/3 bg-gray-50 border-r border-gray-200 p-6">
          <h2 className="font-semibold text-lg mb-4">Prompt Details</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Service Target</label>
              <select className="mt-1 block w-full border border-gray-300 rounded-md p-2 text-sm">
                <option>AI Tutor</option>
                <option>AI Career Advisor</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Version</label>
              <input type="text" value="1.0.0" disabled className="mt-1 block w-full border border-gray-200 bg-gray-100 rounded-md p-2 text-sm text-gray-500" />
            </div>
            <button className="w-full bg-indigo-600 text-white px-4 py-2 rounded shadow hover:bg-indigo-700 transition">Save Draft</button>
          </div>
        </div>

        {}
        <div className="w-full md:w-2/3 p-6 flex flex-col">
          <h2 className="font-semibold text-lg mb-4">Template Editor</h2>
          <div className="flex-1 bg-gray-900 rounded-lg p-4">
            <textarea 
              className="w-full h-full min-h-[300px] bg-transparent text-gray-100 font-mono text-sm focus:outline-none resize-none"
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
            />
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs mr-2">Tip</span>
            Use <code className="mx-1 bg-gray-100 px-1 rounded">{'{{variable}}'}</code> syntax for dynamic injection.
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromptManager;
