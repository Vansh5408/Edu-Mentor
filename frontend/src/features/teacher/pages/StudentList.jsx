import React, { useState } from 'react';
import { FiSearch, FiUsers } from 'react-icons/fi';
import { useTeacher } from '../contexts/TeacherContext';

const StudentList = () => {
  const { students, loading, error } = useTeacher();
  const [search, setSearch] = useState('');

  if (loading) return <div className="p-8 text-slate-500 font-medium">Loading students...</div>;

  const q = search.trim().toLowerCase();
  const filtered = (Array.isArray(students) ? students : []).filter((s) => {
    if (!q) return true;
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.email || '').toLowerCase().includes(q) ||
      (s.courseTitle || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Enrolled Students</h1>
          <p className="text-slate-500 text-sm mt-1">Monitor learner progress across your courses.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, course..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>
      </div>

      {error && (
        <div className="mb-5 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="p-4">Student</th>
                <th className="p-4">Class</th>
                <th className="p-4">Enrolled Course</th>
                <th className="p-4">Progress</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-slate-500">
                    <FiUsers className="mx-auto text-4xl text-slate-300 mb-3" />
                    <p className="font-semibold text-slate-700">No students enrolled yet.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((s, idx) => (
                  <tr key={`${s.id || s._id || idx}-${idx}`} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4">
                      <p className="font-semibold text-slate-900">{s.name || 'Student'}</p>
                      <p className="text-xs text-slate-500">{s.email || ''}</p>
                    </td>
                    <td className="p-4 text-slate-600">{s.class || s.classLevel ? `Class ${s.class || s.classLevel}` : '—'}</td>
                    <td className="p-4 text-slate-900 font-medium">{s.courseTitle || '—'}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, Number(s.completionPercentage || 0)))}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-600 font-semibold">{s.completionPercentage || 0}%</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          s.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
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
