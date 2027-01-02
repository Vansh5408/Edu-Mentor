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
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    chapterRef: '',
    topicRef: '',
    sequenceNumber: 1,
  });
  const [selectedNode, setSelectedNode] = useState('');

  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [notesFile, setNotesFile] = useState(null);

  useEffect(() => {
    const fetchCurriculum = async () => {
      try {
        const res = await apiClient.get(`/courses/${courseId}/chapters`);
        const list = res?.data?.data ?? [];
        setChapters(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error(err);
        setError('Unable to load chapters for this course.');
      }
    };
    if (courseId) fetchCurriculum();
  }, [courseId]);

  const handleNodeChange = (value) => {
    setSelectedNode(value);
    if (!value) {
      setFormData((prev) => ({ ...prev, chapterRef: '', topicRef: '' }));
      return;
    }
    const [kind, chapterId, topicId] = value.split(':');
    if (kind === 'topic') {
      setFormData((prev) => ({ ...prev, chapterRef: chapterId || '', topicRef: topicId || '' }));
    } else {
      setFormData((prev) => ({ ...prev, chapterRef: chapterId || '', topicRef: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.chapterRef && !formData.topicRef) {
      setError('Please select a chapter/topic to attach this lesson to.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const lessonPayload = {
        title: formData.title,
        description: formData.description,
        sequenceNumber: formData.sequenceNumber,
        courseRef: courseId,
      };
      if (formData.chapterRef) lessonPayload.chapterRef = formData.chapterRef;
      if (formData.topicRef) lessonPayload.topicRef = formData.topicRef;

      const lessonRes = await apiClient.post('/lessons', lessonPayload);
      const lessonId = lessonRes?.data?.data?._id;

      if (lessonId && (videoFile || videoUrl)) {
        const videoData = new FormData();
        if (videoFile) {
          videoData.append('video', videoFile);
        } else {
          videoData.append('videoUrl', videoUrl);
        }
        await apiClient.post(`/lessons/${lessonId}/video`, videoData);
      }

      if (lessonId && notesFile) {
        const notesData = new FormData();
        notesData.append('notes', notesFile);
        notesData.append('title', `${formData.title} Notes`);
        await apiClient.post(`/lessons/${lessonId}/notes`, notesData);
      }

      navigate('/teacher/dashboard/courses');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create lesson.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-4xl mx-auto">
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Create New Lesson</h1>

        {error && (
          <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-lg font-bold border-b border-slate-100 pb-2">Lesson Details</h2>
            <Input
              label="Lesson Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Description</label>
              <textarea
                rows="3"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-slate-700">Assign to Chapter / Topic</label>
                <select
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white"
                  value={selectedNode}
                  onChange={(e) => handleNodeChange(e.target.value)}
                  required
                >
                  <option value="">Select Chapter or Topic...</option>
                  {chapters.map((chap) =>
                    chap.topics && chap.topics.length > 0 ? (
                      <optgroup key={chap._id} label={chap.title}>
                        {chap.topics.map((topic) => (
                          <option key={topic._id} value={`topic:${chap._id}:${topic._id}`}>{topic.title}</option>
                        ))}
                      </optgroup>
                    ) : (
                      <option key={chap._id} value={`chapter:${chap._id}`}>{chap.title}</option>
                    )
                  )}
                </select>
              </div>

              <Input
                label="Sequence Number"
                type="number"
                value={formData.sequenceNumber}
                onChange={(e) => setFormData({ ...formData, sequenceNumber: parseInt(e.target.value, 10) || 1 })}
                min="1"
                required
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-bold border-b border-slate-100 pb-2">Media &amp; Content</h2>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <h3 className="font-semibold text-slate-900 text-sm">Video Content</h3>
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">Upload Video File (.mp4, .mov)</label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => {
                    setVideoFile(e.target.files?.[0] || null);
                    setVideoUrl('');
                  }}
                  className="text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-px bg-slate-300 flex-1" />
                <span className="text-[10px] text-slate-400 font-bold uppercase">OR</span>
                <div className="h-px bg-slate-300 flex-1" />
              </div>
              <Input
                label="External Video URL (YouTube, Vimeo)"
                value={videoUrl}
                onChange={(e) => {
                  setVideoUrl(e.target.value);
                  setVideoFile(null);
                }}
                disabled={Boolean(videoFile)}
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>

            <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
              <h3 className="font-semibold text-indigo-900 text-sm mb-2">Study Notes (PDF)</h3>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setNotesFile(e.target.files?.[0] || null)}
                className="text-sm"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Lesson'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LessonCreator;
