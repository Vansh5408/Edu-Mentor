import React from 'react';
import WorkflowCanvas from '../../components/workflow/WorkflowCanvas';
import { Link } from 'react-router-dom';

const WorkflowBuilder = () => {
  return (
    <div className="h-screen flex flex-col">
      <div className="bg-white border-b px-6 py-3 flex justify-between items-center shadow-sm z-10 relative">
        <div className="flex items-center gap-4">
          <Link to="/workflows" className="text-gray-500 hover:text-gray-900">← Back</Link>
          <h1 className="font-semibold text-lg text-gray-900">Workflow Builder</h1>
        </div>
      </div>
      <div className="flex-grow">
        <WorkflowCanvas />
      </div>
    </div>
  );
};

export default WorkflowBuilder;
