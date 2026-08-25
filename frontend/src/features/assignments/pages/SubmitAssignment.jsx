import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assignmentApi } from '../services/assignmentApi';
import { FiUploadCloud } from 'react-icons/fi';

const SubmitAssignment = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file && !text) return alert('Please provide a file or text submission');

    setSubmitting(true);
    const formData = new FormData();
    if (file) formData.append('files', file);
    if (text) formData.append('submissionText', text);

    try {
      await assignmentApi.submitAssignment(assignmentId, formData);
      alert('Assignment submitted successfully!');
      navigate('/student/assignments');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Submit Assignment</h1>
        <p className="text-gray-500 mt-1">Upload your work or write your response directly.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">Upload File</label>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-gray-500 bg-gray-50 hover:bg-blue-50 transition-colors cursor-pointer relative">
            <FiUploadCloud className="text-4xl mb-2 text-blue-500" />
            <p className="font-medium text-sm">Drag & drop your file here, or click to browse</p>
            <p className="text-xs mt-1">Supported: PDF, DOC, DOCX, ZIP, PNG, JPG</p>
            <input 
              type="file" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </div>
          {file && <p className="mt-2 text-sm font-bold text-green-600">Selected: {file.name}</p>}
        </div>

        <div className="mb-8">
          <label className="block text-sm font-bold text-gray-700 mb-2">Text Response (Optional)</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all resize-none"
            placeholder="Write your answer or add comments for the teacher here..."
          ></textarea>
        </div>

        <button 
          type="submit" 
          disabled={submitting}
          className={`w-full py-3 rounded-xl font-bold text-white transition-all shadow-lg ${submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30'}`}
        >
          {submitting ? 'Uploading & Submitting...' : 'Submit Assignment'}
        </button>
      </form>
    </div>
  );
};

export default SubmitAssignment;
