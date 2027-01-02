import React, { useState, useEffect } from 'react';
import { Webhook, Plus, Trash2, Edit2, Activity } from 'lucide-react';
import api from "../../services/apiClient";

const WebhookManager = () => {
  const [webhooks, setWebhooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    targetUrl: '',
    events: ['student.created']
  });

  const availableEvents = [
    'student.created', 'course.enrolled', 'payment.completed', 
    'assignment.submitted', 'quiz.completed', 'certificate.generated'
  ];

  useEffect(() => {
    fetchWebhooks();
  }, []);

  const fetchWebhooks = async () => {
    setError('');
    try {
      const response = await api.get('/developer/webhooks');
      setWebhooks(Array.isArray(response?.data?.data) ? response.data.data : []);
    } catch (err) {
      setWebhooks([]);
      setError(err?.response?.data?.message || err?.message || 'Failed to load webhooks.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    let parsedUrl;
    try {
      parsedUrl = new URL(formData.targetUrl.trim());
    } catch {
      setSubmitError('Please enter a valid webhook URL (starting with https:// or http://).');
      return;
    }
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      setSubmitError('Webhook URL must use https:// or http:// protocol.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/developer/webhooks', {
        ...formData,
        targetUrl: parsedUrl.toString(),
      });
      setShowModal(false);
      setFormData({ name: '', targetUrl: '', events: ['student.created'] });
      await fetchWebhooks();
    } catch (err) {
      setSubmitError(err?.response?.data?.message || err?.message || 'Failed to create webhook.');
    } finally {
      setSubmitting(false);
    }
  };

  const safeWebhooks = Array.isArray(webhooks) ? webhooks : [];

  const handleEventToggle = (event) => {
    setFormData(prev => {
      const events = prev.events.includes(event)
        ? prev.events.filter(e => e !== event)
        : [...prev.events, event];
      return { ...prev, events };
    });
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Webhook className="w-8 h-8 mr-3 text-green-600" />
            Webhooks
          </h1>
          <p className="text-gray-500 mt-2">Subscribe to real-time events via HTTP callbacks.</p>
        </div>
        <button 
          onClick={() => { setSubmitError(''); setShowModal(true); }}
          className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-md"
        >
          <Plus className="w-5 h-5" />
          <span>Add Webhook</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {safeWebhooks.length === 0 ? (
            <div className="col-span-full bg-white dark:bg-gray-800 p-12 text-center rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
              <Webhook className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">No webhooks configured</h3>
              <p className="text-gray-500 mt-2">Create a webhook to receive real-time data when events happen in EduMentor.</p>
            </div>
          ) : (
            safeWebhooks.map((webhook, idx) => (
              <div key={webhook._id || idx} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
                      <span className={`w-2 h-2 rounded-full mr-2 ${webhook.isActive ? 'bg-green-500' : 'bg-red-500'}`}></span>
                      {webhook.name}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1 font-mono break-all">{webhook.targetUrl}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button type="button" disabled title="Editing webhooks is not yet supported" className="text-gray-300 p-1 cursor-not-allowed"><Edit2 className="w-4 h-4" /></button>
                    <button type="button" disabled title="Deleting webhooks is not yet supported" className="text-gray-300 p-1 cursor-not-allowed"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                
                <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center text-sm text-gray-500 mb-3">
                    <Activity className="w-4 h-4 mr-2" />
                    Subscribed Events
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(Array.isArray(webhook.events) ? webhook.events : []).map(e => (
                      <span key={e} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-md">
                        {e}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-xl w-full shadow-2xl my-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Create Webhook</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g., Zapier Student Sync"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent outline-none transition-all dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">Target URL</label>
                <input 
                  type="url" 
                  value={formData.targetUrl}
                  onChange={(e) => setFormData({...formData, targetUrl: e.target.value})}
                  placeholder="https://your-domain.com/webhook"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent outline-none transition-all dark:text-white"
                  required
                />
                <p className="text-xs text-gray-500 mt-1.5">HTTPS endpoints are strongly recommended for webhook security.</p>
                {formData.targetUrl.trim().toLowerCase().startsWith('http://') && (
                  <p className="text-xs text-amber-600 mt-1">Warning: Plain HTTP sends payloads unencrypted.</p>
                )}
              </div>
              {submitError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  {submitError}
                </div>
              )}
              
              <div>
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-3">Events to Subscribe</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto p-1">
                  {availableEvents.map(event => (
                    <label key={event} className="flex items-center space-x-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={formData.events.includes(event)}
                        onChange={() => handleEventToggle(event)}
                        className="sr-only"
                      />
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                        formData.events.includes(event) ? 'bg-green-500 border-green-500' : 'border-gray-300 dark:border-gray-600 group-hover:border-green-400'
                      }`}>
                        {formData.events.includes(event) && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
                      </div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{event}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submitting || formData.events.length === 0}
                  className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Creating...' : 'Create Webhook'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WebhookManager;
