import React from 'react';

const TaskManager = () => {
  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Task Manager</h1>
      <p className="text-gray-500 mb-6">Track manual and review tasks assigned through automation workflows.</p>
      <div className="bg-white rounded-xl shadow-sm border border-dashed border-gray-300 p-12 text-center">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Task tracking is not yet available</h2>
        <p className="text-sm text-gray-500 max-w-md mx-auto">
          Workflow-assigned tasks are not yet exposed by the backend API. No tasks are currently queued to display.
        </p>
      </div>
    </div>
  );
};

export default TaskManager;
