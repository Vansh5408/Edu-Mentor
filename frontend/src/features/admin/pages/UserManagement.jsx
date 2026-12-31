import React, { useState } from 'react';
import { FiUserX, FiUserCheck, FiSearch, FiUsers } from 'react-icons/fi';
import { useAdmin } from '../contexts/AdminContext';
import { adminApi } from '../services/adminApi';

const normalizeRole = (role) => (role || '').toString().trim().toLowerCase();

const UserManagement = () => {
  const { users, refreshData, loading, error } = useAdmin();
  const [filterRole, setFilterRole] = useState('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  if (loading) return <div className="p-8 text-slate-500 font-medium">Loading users...</div>;

  const q = search.trim().toLowerCase();
  const filteredUsers = (Array.isArray(users) ? users : []).filter((u) => {
    const roleMatch = filterRole === 'all' || normalizeRole(u.role) === filterRole;
    const name = (u.fullName || u.name || '').toLowerCase();
    const email = (u.email || '').toLowerCase();
    const textMatch = !q || name.includes(q) || email.includes(q);
    return roleMatch && textMatch;
  });

  const handleToggleStatus = async (user) => {
    const isSuspended = (user.status || '').toLowerCase() === 'suspended' || user.isActive === false;
    const actionLabel = isSuspended ? 'reactivate' : 'suspend';
    if (!window.confirm(`Are you sure you want to ${actionLabel} ${user.fullName || user.name || user.email}?`)) return;

    setBusyId(user._id);
    setFeedback({ type: '', text: '' });
    try {
      if (isSuspended) {
        await adminApi.activateUser(user._id);
        setFeedback({ type: 'success', text: 'User reactivated successfully.' });
      } else {
        await adminApi.suspendUser(user._id);
        setFeedback({ type: 'success', text: 'User suspended successfully.' });
      }
      refreshData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || `Failed to ${actionLabel} user.` });
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleChange = async (user, newRole) => {
    if (normalizeRole(user.role) === normalizeRole(newRole)) return;
    setBusyId(user._id);
    setFeedback({ type: '', text: '' });
    try {
      const canonical = newRole.charAt(0).toUpperCase() + newRole.slice(1).toLowerCase();
      await adminApi.updateUserRole(user._id, canonical);
      setFeedback({ type: 'success', text: `Role updated to ${canonical}.` });
      refreshData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Role update endpoint unavailable or denied.' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">User Administration</h1>
        <p className="text-slate-500 text-sm mt-1">Manage student, teacher, and administrator accounts.</p>
      </div>

      {error && (
        <div className="mb-5 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {feedback.text && (
        <div
          className={`mb-5 px-4 py-3 rounded-xl text-sm font-medium border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-wrap justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'student', label: 'Students' },
            { id: 'teacher', label: 'Teachers' },
            { id: 'admin', label: 'Admins' },
          ].map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => setFilterRole(role.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                filterRole === role.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left min-w-[700px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              <th className="p-4">User</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4">Joined</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-12 text-center text-slate-500">
                  <FiUsers className="mx-auto text-4xl text-slate-300 mb-3" />
                  <p className="font-semibold text-slate-700">No users match your filter.</p>
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => {
                const roleLower = normalizeRole(user.role);
                const isSuspended = (user.status || '').toLowerCase() === 'suspended' || user.isActive === false;
                return (
                  <tr key={user._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4">
                      <p className="font-semibold text-slate-900">{user.fullName || user.name || 'Unnamed User'}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </td>
                    <td className="p-4">
                      <select
                        value={roleLower || 'student'}
                        disabled={busyId === user._id}
                        onChange={(e) => handleRoleChange(user, e.target.value)}
                        aria-label={`Change role for ${user.fullName || user.name || user.email}`}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border border-transparent cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${
                          roleLower === 'admin'
                            ? 'bg-rose-100 text-rose-700'
                            : roleLower === 'teacher'
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <option value="student">Student</option>
                        <option value="teacher">Teacher</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          isSuspended ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {isSuspended ? 'Suspended' : user.status || 'Active'}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        disabled={busyId === user._id}
                        onClick={() => handleToggleStatus(user)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50 ${
                          isSuspended
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        }`}
                      >
                        {isSuspended ? <><FiUserCheck /> Activate</> : <><FiUserX /> Suspend</>}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;
