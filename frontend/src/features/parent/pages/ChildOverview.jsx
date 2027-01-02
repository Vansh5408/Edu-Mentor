import React from 'react';
import { useParent } from '../contexts/ParentContext';
import { FiUser, FiActivity } from 'react-icons/fi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const ChildOverview = () => {
  const { selectedChild, performanceData, performanceLoading, error } = useParent();

  if (!selectedChild) return (
    <div className="flex flex-col items-center justify-center h-64 text-gray-500 bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
      <FiUser className="text-4xl mb-4 text-gray-300" />
      <p>Select a child to view their academic overview.</p>
    </div>
  );

  if (performanceLoading) return <div className="p-8 text-gray-600">Loading analytics...</div>;

  if (error && !performanceData) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-sm font-medium">
        {error}
      </div>
    );
  }

  if (!performanceData) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-gray-200 text-gray-500">
        No analytics data available for this student yet.
      </div>
    );
  }

  const rawQuizzes = Array.isArray(performanceData?.quizzes) ? performanceData.quizzes : [];
  const quizData = rawQuizzes.map((q, i) => ({
    name: `Q${i + 1}`,
    score: q?.score ?? 0,
  })).reverse();

  const handlePrint = () => {
    window.print();
  };

  const childName = selectedChild.fullName || selectedChild.name || 'Student';
  const childClass = selectedChild.classLevel || selectedChild.class || '—';

  return (
    <div className="space-y-6 print-container">
      {}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200 flex justify-between items-center">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-md">
            {selectedChild.profileImage ? <img src={selectedChild.profileImage} alt="Profile" className="w-full h-full object-cover"/> : <FiUser className="text-blue-500 text-3xl" />}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{childName}</h2>
            <p className="text-gray-500">{selectedChild.schoolName || 'EduMentor Academy'} • Class {childClass}</p>
          </div>
        </div>
        <button onClick={handlePrint} className="px-6 py-2 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 print:hidden">
          Export Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Quiz Average</h3>
          <p className="text-4xl font-black text-blue-600">{performanceData.averageScore ?? 0}%</p>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">XP Level</h3>
          <p className="text-4xl font-black text-yellow-600">Lvl {performanceData.currentLevel ?? 1}</p>
          <p className="text-sm text-yellow-700 mt-1">{performanceData.totalXP ?? 0} Total XP</p>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Classes Attended</h3>
          <p className="text-4xl font-black text-green-600">{performanceData.classesAttended ?? 0}</p>
        </div>

        {}
        <div className="md:col-span-3 bg-white p-6 rounded-3xl shadow-sm border border-gray-200 min-w-0">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2"><FiActivity /> Recent Quiz Performance</h3>
          <div className="h-64 w-full min-w-0">
            {quizData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={quizData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={3} dot={{ r: 5, fill: '#2563eb' }} />
                  <CartesianGrid stroke="#f1f5f9" strokeDasharray="5 5" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" domain={[0, 100]} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">No recent quizzes taken.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChildOverview;
