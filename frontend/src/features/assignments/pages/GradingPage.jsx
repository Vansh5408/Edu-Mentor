import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { assignmentApi } from '../services/assignmentApi';

const getSafeUrl = (url) => {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  return null;
};

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
};

const GradingPage = () => {
  const { assignmentId } = useParams();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [gradeFeedback, setGradeFeedback] = useState({ type: '', text: '' });

  
  const [activeSubId, setActiveSubId] = useState(null);
  const [marks, setMarks] = useState('');
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchSubs = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await assignmentApi.getSubmissions(assignmentId);
        if (!active) return;
        const list = res?.data?.data;
        setSubmissions(Array.isArray(list) ? list : []);
      } catch (err) {
        if (!active) return;
        console.error(err);
        setSubmissions([]);
        setError(err.response?.data?.message || err.message || 'Unable to load submissions.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchSubs();
    return () => { active = false; };
  }, [assignmentId]);

  const handleGrade = async (e) => {
    e.preventDefault();
    setGradeFeedback({ type: '', text: '' });
    if (marks === '' || marks === null || marks === undefined || !Number.isFinite(Number(marks))) {
      setGradeFeedback({ type: 'error', text: 'Valid numeric marks are required.' });
      return;
    }

    const numericMarks = Number(marks);
    setSaving(true);
    try {
      await assignmentApi.gradeSubmission(activeSubId, { marks: numericMarks, feedbackText: feedback });
      setSubmissions(prev => prev.map(s => s._id === activeSubId ? { ...s, submissionStatus: 'Graded', marks: numericMarks, feedbackText: feedback } : s));
      setGradeFeedback({ type: 'success', text: 'Submission graded successfully.' });
      setActiveSubId(null);
      setMarks('');
      setFeedback('');
    } catch (err) {
      setGradeFeedback({ type: 'error', text: err.response?.data?.message || err.message || 'Failed to grade submission.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8">Loading submissions...</div>;

  const activeSubmission = submissions.find(s => s._id === activeSubId);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-4">
      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}
      {gradeFeedback.text && (
        <div className={`px-4 py-3 rounded-xl text-sm border ${gradeFeedback.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
          {gradeFeedback.text}
        </div>
      )}
      <div className="flex gap-8">
        {}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200 bg-gray-50">
            <h2 className="text-xl font-bold text-gray-900">Student Submissions</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {submissions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No submissions yet.</div>
            ) : (
              submissions.map(sub => (
                <div 
                  key={sub._id} 
                  onClick={() => {
                    setActiveSubId(sub._id);
                    setMarks(sub.marks ?? '');
                    setFeedback(sub.feedbackText ?? sub.feedback ?? '');
                    setGradeFeedback({ type: '', text: '' });
                  }}
                  className={`p-6 cursor-pointer transition-colors ${activeSubId === sub._id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-gray-900">{sub.studentRef?.name || 'Unknown Student'}</h3>
                    <span className={`px-2 py-1 text-xs font-bold rounded-md ${sub.submissionStatus === 'Graded' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {sub.submissionStatus}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mb-2">Attempt: {sub.attemptNumber ?? 1} | Submitted: {formatDate(sub.submittedAt)}</p>
                  {sub.lateSubmission && <span className="text-xs font-bold text-red-600">Late Submission</span>}
                </div>
              ))
            )}
          </div>
        </div>

        {}
        <div className="w-[500px]">
          {activeSubmission ? (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 sticky top-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Grade Submission</h2>
              
              <div className="mb-6 bg-gray-50 p-4 rounded-xl border border-gray-200">
                <h4 className="font-bold text-sm text-gray-700 mb-2">Student Work</h4>
                {activeSubmission.submissionText && <p className="text-sm text-gray-600 bg-white p-3 border rounded-lg mb-3 italic">"{activeSubmission.submissionText}"</p>}
                {Array.isArray(activeSubmission.submissionFiles) && activeSubmission.submissionFiles.length > 0 ? (
                  activeSubmission.submissionFiles.map((fileUrl, idx) => {
                    const safeUrl = getSafeUrl(fileUrl);
                    return safeUrl ? (
                      <a key={idx} href={safeUrl} target="_blank" rel="noreferrer" className="text-blue-600 text-sm font-medium hover:underline block truncate mb-1">
                        View Attached File {idx + 1}
                      </a>
                    ) : (
                      <span key={idx} className="text-xs text-red-600 block mb-1">Attached file link unavailable (invalid URL).</span>
                    );
                  })
                ) : (
                  <p className="text-xs text-gray-500">No files attached.</p>
                )}
              </div>

              <form onSubmit={handleGrade} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Marks Awarded</label>
                  <input 
                    type="number" 
                    value={marks} 
                    onChange={e => setMarks(e.target.value)} 
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white transition-colors"
                    placeholder="e.g., 85"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Feedback Comments</label>
                  <textarea 
                    value={feedback} 
                    onChange={e => setFeedback(e.target.value)} 
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white transition-colors resize-none"
                    placeholder="Great job on the..."
                  />
                </div>
                <button type="submit" disabled={saving} className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 hover:bg-blue-700 disabled:bg-gray-400 transition-colors">
                  {saving ? 'Publishing...' : 'Publish Grade'}
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-2xl h-full min-h-[400px] flex items-center justify-center text-gray-400 font-medium text-sm p-8 text-center">
              Select a student submission from the list to begin grading.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GradingPage;
