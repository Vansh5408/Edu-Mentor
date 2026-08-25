import React, { useState } from 'react';
import { useAdmin } from '../contexts/AdminContext';
import { adminApi } from '../services/adminApi';
import { FiMoreVertical, FiUserX, FiShield } from 'react-icons/fi';

const UserManagement = () => {
  const { users, refreshData, loading } = useAdmin();
  const [filterRole, setFilterRole] = useState('All');
  const [search, setSearch] = useState('');
  
  if (loading) return <div className="p-8">Loading users...</div>;

  const filteredUsers = users.filter(u => 
    (filterRole === 'All' || u.role === filterRole) &&
    (u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
  );

  const handleSuspend = async (userId) => {
    if(window.confirm('Are you sure you want to suspend this user?')) {
      try {
        await adminApi.suspendUser(userId);
        alert('User suspended successfully.');
        refreshData();
      } catch (err) {
        alert('Failed to suspend user.');
      }
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Administration</h1>
          <p className="text-gray-500 mt-1">Manage platform access and permissions.</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 mb-6 flex justify-between items-center gap-4">
        <input 
          type="text" 
          placeholder="Search by name or email..." 
          className="px-4 py-2 border rounded-lg w-96 bg-gray-50 focus:bg-white"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="flex gap-2">
          {['All', 'Student', 'Teacher', 'Admin'].map(role => (
            <button 
              key={role}
              onClick={() => setFilterRole(role)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${filterRole === role ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 font-semibold text-gray-600 text-sm">User</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Role</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Joined</th>
              <th className="p-4 font-semibold text-gray-600 text-sm text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredUsers.map(user => (
              <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4">
                  <p className="font-bold text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                    user.role === 'Admin' ? 'bg-red-100 text-red-700' :
                    user.role === 'Teacher' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="p-4 text-sm text-gray-600">{new Date(user.createdAt).toLocaleDateString()}</td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Manage Permissions"><FiShield /></button>
                  <button onClick={() => handleSuspend(user._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg" title="Suspend"><FiUserX /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;
