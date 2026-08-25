import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Button from '../../../components/Button/Button';
import Input from '../../../components/Input/Input';
import apiClient from '../../../services/apiClient';

const LessonCreator = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [chapters, setChapters] = useState([]);
  
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    topicRef: '',
    sequenceNumber: 1
  });
  
  // Media files
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(''); // for external links
  const [notesFile, setNotesFile] = useState(null);

  useEffect(() => {
    // Fetch chapters and their topics so teacher can assign lesson
    const fetchCurriculum = async () => {
      try {
        const res = await apiClient.get(`/courses/${courseId}/chapters`);
        setChapters(res.data.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCurriculum();
  }, [courseId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.topicRef) return alert('Please select a topic to attach this lesson to.');
    
    setLoading(true);
    try {
      // 1. Create the lesson shell
      const lessonRes = await apiClient.post(`/lessons`, formData);
      const lessonId = lessonRes.data.data._id;
      
      // 2. Upload Video (if file or url provided)
      if (videoFile || videoUrl) {
        const videoData = new FormData();
        if (videoFile) {
          videoData.append('video', videoFile);
        } else {
          videoData.append('videoUrl', videoUrl);
        }
        await apiClient.post(`/lessons/${lessonId}/video`, videoData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      
      if (notesFile) {
        const notesData = new FormData();
        notesData.append('notes', notesFile);
        notesData.append('title', formData.title + ' Notes');
        await apiClient.post(`/lessons/${lessonId}/notes`, notesData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      alert('Lesson created successfully!');
      navigate(`/teacher/dashboard/courses/${courseId}`); 
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create lesson');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Lesson</h1>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        
        {}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold border-b pb-2">Lesson Details</h2>
          <Input 
            label="Lesson Title" 
            value={formData.title}
            onChange={e => setFormData({...formData, title: e.target.value})}
            required 
          />
          
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Description</label>
            <textarea 
              rows="3" 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Assign to Topic</label>
              <select 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white"
                value={formData.topicRef}
                onChange={e => setFormData({...formData, topicRef: e.target.value})}
                required
              >
                <option value="">Select Topic...</option>
                {chapters.map(chap => (
                  <optgroup key={chap._id} label={chap.title}>
                    {(chap.topics || []).map(topic => (
                      <option key={topic._id} value={topic._id}>{topic.title}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            
            <Input 
              label="Sequence Number" 
              type="number"
              value={formData.sequenceNumber}
              onChange={e => setFormData({...formData, sequenceNumber: parseInt(e.target.value) || 1})}
              min="1"
              required 
            />
          </div>
        </div>

        {}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold border-b pb-2">Media & Content</h2>
          
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <h3 className="font-medium text-gray-900 mb-2">Video Content</h3>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm text-gray-600">Upload Video File (.mp4, .mov)</label>
                <input 
                  type="file" 
                  accept="video/*"
                  onChange={e => { setVideoFile(e.target.files[0]); setVideoUrl(''); }}
                  className="text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-px bg-gray-300 flex-1"></div>
                <span className="text-xs text-gray-400 font-bold uppercase">OR</span>
                <div className="h-px bg-gray-300 flex-1"></div>
              </div>
              <Input 
                label="External Video URL (YouTube, Vimeo)" 
                value={videoUrl}
                onChange={e => { setVideoUrl(e.target.value); setVideoFile(null); }}
                disabled={!!videoFile}
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 mt-4">
            <h3 className="font-medium text-blue-900 mb-2">Study Notes (PDF)</h3>
            <div className="flex flex-col gap-1">
              <label className="text-sm text-blue-800">Upload PDF Notes</label>
              <input 
                type="file" 
                accept="application/pdf"
                onChange={e => setNotesFile(e.target.files[0])}
                className="text-sm"
              />
            </div>
          </div>
        </div>

        <div className="pt-6 border-t flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Lesson'}</Button>
        </div>
      </form>
    </div>
  );
};

export default LessonCreator;
