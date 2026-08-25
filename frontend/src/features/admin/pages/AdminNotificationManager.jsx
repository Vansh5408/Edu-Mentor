import React, { useState } from 'react';
import { adminApi } from '../services/adminApi';
import { FiSend } from 'react-icons/fi';

const AdminNotificationManager = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [audience, setAudience] = useState('All');

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!title || !description) return alert('Fill all fields');

    try {
      await adminApi.createAnnouncement({ title, description, audience });
      alert('Announcement Broadcasted Successfully!');
      setTitle('');
      setDescription('');
    } catch (err) {
      alert('Failed to broadcast');
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Broadcast Manager</h1>
        <p className="text-gray-500 mt-1">Send real-time announcements to platform users.</p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
        <form onSubmit={handleBroadcast} className="flex flex-col gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Target Audience</label>
            <select 
              value={audience} 
              onChange={e => setAudience(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white transition-colors"
            >
              <option value="All">All Users (Global)</option>
              <option value="Students">All Students</option>
              <option value="Teachers">All Teachers</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Announcement Title</label>
            <input 
              type="text" 
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g., Scheduled System Maintenance"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Message Body</label>
            <textarea 
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              placeholder="Write your announcement details here..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white transition-colors resize-none"
            />
          </div>

          <button 
            type="submit" 
            className="self-end flex items-center gap-2 bg-red-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-600/30 mt-4"
          >
            <FiSend /> Broadcast Now
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminNotificationManager;
