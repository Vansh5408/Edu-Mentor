import React from 'react';
import { useTeacher } from '../contexts/TeacherContext';

const StudentList = () => {
  const { students, loading } = useTeacher();

  if (loading) return <div className="p-8">Loading students...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Enrolled Students</h1>
        <p className="text-gray-500 mt-1">Monitor the progress of all students across your courses.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-sm font-semibold text-gray-600 uppercase tracking-wider">
                <th className="p-4">Student Name</th>
                <th className="p-4">Class</th>
                <th className="p-4">Enrolled Course</th>
                <th className="p-4">Progress</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {students.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">No students enrolled yet.</td>
                </tr>
              ) : (
                students.map((s, idx) => (
                  <tr key={`${s.id}-${idx}`} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <p className="font-medium text-gray-900">{s.name}</p>
                      <p className="text-xs text-gray-500">{s.email}</p>
                    </td>
                    <td className="p-4 text-gray-600">Class {s.class}</td>
                    <td className="p-4 text-gray-900 font-medium">{s.courseTitle}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-500 rounded-full" 
                            style={{ width: `${s.completionPercentage || 0}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-600 font-medium">{s.completionPercentage || 0}%</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold ${s.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                        {s.status || 'Active'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentList;
