import React, { useState } from 'react';
import { FiSend } from 'react-icons/fi';
import { adminApi } from '../services/adminApi';

const AdminNotificationManager = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [audience, setAudience] = useState('All');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setFeedback({ type: 'error', text: 'Please fill in both title and message body.' });
      return;
    }

    setSending(true);
    setFeedback({ type: '', text: '' });
    try {
      await adminApi.createAnnouncement({
        title: title.trim(),
        description: description.trim(),
        message: description.trim(),
        audience,
      });
      setFeedback({ type: 'success', text: 'Announcement broadcasted successfully!' });
      setTitle('');
      setDescription('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to broadcast announcement.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Broadcast Manager</h1>
        <p className="text-slate-500 text-sm mt-1">Send real-time announcements to platform users.</p>
      </div>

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

      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
        <form onSubmit={handleBroadcast} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Target Audience</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="All">All Users (Global)</option>
              <option value="Students">All Students</option>
              <option value="Teachers">All Teachers</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Announcement Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., CBSE Class 10 Mock Test Series Live!"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Message Body</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Write your announcement details here..."
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="self-end flex items-center gap-2 bg-rose-600 text-white px-7 py-2.5 rounded-xl text-sm font-bold hover:bg-rose-700 disabled:opacity-50 transition-colors shadow-sm"
          >
            <FiSend /> {sending ? 'Sending...' : 'Broadcast Now'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminNotificationManager;
