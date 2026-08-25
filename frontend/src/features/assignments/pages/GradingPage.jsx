import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assignmentApi } from '../services/assignmentApi';

const GradingPage = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  
  const [activeSubId, setActiveSubId] = useState(null);
  const [marks, setMarks] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const fetchSubs = async () => {
      try {
        const res = await assignmentApi.getSubmissions(assignmentId);
        setSubmissions(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSubs();
  }, [assignmentId]);

  const handleGrade = async (e) => {
    e.preventDefault();
    if (!marks) return alert('Marks are required');

    try {
      await assignmentApi.gradeSubmission(activeSubId, { marks: Number(marks), feedbackText: feedback });
      alert('Submission graded successfully!');
      
      setSubmissions(prev => prev.map(s => s._id === activeSubId ? { ...s, submissionStatus: 'Graded', marks: Number(marks) } : s));
      setActiveSubId(null);
      setMarks('');
      setFeedback('');
    } catch (err) {
      alert('Failed to grade submission');
    }
  };

  if (loading) return <div className="p-8">Loading submissions...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto flex gap-8">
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
                onClick={() => { setActiveSubId(sub._id); setMarks(sub.marks || ''); }}
                className={`p-6 cursor-pointer transition-colors ${activeSubId === sub._id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-900">{sub.studentRef?.name || 'Unknown Student'}</h3>
                  <span className={`px-2 py-1 text-xs font-bold rounded-md ${sub.submissionStatus === 'Graded' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {sub.submissionStatus}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-2">Attempt: {sub.attemptNumber} | Submitted: {new Date(sub.submittedAt).toLocaleDateString()}</p>
                {sub.lateSubmission && <span className="text-xs font-bold text-red-600">Late Submission</span>}
              </div>
            ))
          )}
        </div>
      </div>

      {}
      <div className="w-[500px]">
        {activeSubId ? (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 sticky top-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Grade Submission</h2>
            
            {}
            {(() => {
              const sub = submissions.find(s => s._id === activeSubId);
              return (
                <div className="mb-6 bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <h4 className="font-bold text-sm text-gray-700 mb-2">Student Work</h4>
                  {sub.submissionText && <p className="text-sm text-gray-600 bg-white p-3 border rounded-lg mb-3 italic">"{sub.submissionText}"</p>}
                  {sub.submissionFiles && sub.submissionFiles.length > 0 ? (
                    sub.submissionFiles.map((fileUrl, idx) => (
                      <a key={idx} href={fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 text-sm font-medium hover:underline block truncate mb-1">
                        View Attached File {idx + 1}
                      </a>
                    ))
                  ) : (
                    <p className="text-xs text-gray-500">No files attached.</p>
                  )}
                </div>
              )
            })()}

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
              <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition-colors">
                Publish Grade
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
  );
};

export default GradingPage;
