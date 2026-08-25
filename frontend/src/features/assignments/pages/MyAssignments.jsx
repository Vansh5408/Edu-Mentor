import React, { useEffect } from 'react';
import { useAssignments } from '../contexts/AssignmentContext';
import { Link } from 'react-router-dom';
import { FiFileText, FiClock, FiCheckCircle } from 'react-icons/fi';

const MyAssignments = () => {
  const { assignments, fetchStudentAssignments, loading } = useAssignments();

  useEffect(() => {
    fetchStudentAssignments();
  }, []);

  if (loading) return <div className="p-8">Loading assignments...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Assignments</h1>
        <p className="text-gray-500 mt-1">Keep track of your coursework and deadlines.</p>
      </div>

      <div className="grid gap-6">
        {assignments.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl text-center text-gray-500 shadow-sm border border-gray-100">
            No assignments due right now.
          </div>
        ) : (
          assignments.map(assignment => (
            <div key={assignment._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center text-xl">
                  <FiFileText />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{assignment.title}</h3>
                  <div className="flex gap-4 mt-2 text-sm text-gray-500 font-medium">
                    <span className="flex items-center gap-1"><FiClock /> Due: {new Date(assignment.deadline).toLocaleString()}</span>
                    <span className="flex items-center gap-1">Marks: {assignment.maximumMarks}</span>
                  </div>
                </div>
              </div>
              <Link 
                to={`/student/assignments/${assignment._id}/submit`}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-colors"
              >
                Submit Now
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyAssignments;
