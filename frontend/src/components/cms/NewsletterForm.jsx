import React, { useState } from 'react';
import api from "../../services/apiClient";

const NewsletterForm = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); 
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    try {
      const res = await api.post('/newsletter/subscribe', { email: email.trim() });
      setStatus('success');
      setMessage(res?.data?.message || 'Subscribed successfully!');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setMessage(err?.response?.data?.message || err?.message || 'Subscription failed. Please try again.');
    }
  };

  return (
    <div className="bg-blue-50 py-12 px-4 rounded-xl shadow-inner text-center">
      <h3 className="text-2xl font-bold text-gray-900 mb-2">Subscribe to our Newsletter</h3>
      <p className="text-gray-600 mb-6 max-w-md mx-auto">Get the latest updates, courses, and educational tips delivered straight to your inbox.</p>
      <form onSubmit={handleSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row gap-2">
        <input 
          type="email" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address" 
          className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <button 
          type="submit" 
          disabled={status === 'loading'}
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
        >
          {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
        </button>
      </form>
      {status === 'success' && <p className="text-green-600 mt-4 font-medium">{message}</p>}
      {status === 'error' && <p className="text-red-600 mt-4 font-medium">{message}</p>}
    </div>
  );
};

export default NewsletterForm;
