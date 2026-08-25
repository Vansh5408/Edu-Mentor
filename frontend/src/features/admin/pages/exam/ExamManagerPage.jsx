import React, { useState } from 'react';
import ExamBuilder from '../../../../components/exam/ExamBuilder';

const ExamManagerPage = () => {
  const [showBuilder, setShowBuilder] = useState(false);

  if (showBuilder) {
    return <ExamBuilder onCancel={() => setShowBuilder(false)} />;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Exam Manager</h1>
        <button 
          onClick={() => setShowBuilder(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          + Create Exam
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500">No exams created yet. Click "Create Exam" to launch the builder.</p>
      </div>
    </div>
  );
};

export default ExamManagerPage;
