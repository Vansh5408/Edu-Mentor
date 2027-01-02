import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiClock, FiBook, FiPlay } from 'react-icons/fi';
import Button from '../../../components/Button/Button';
import Breadcrumb from '../../learning/components/Breadcrumb';
import LoadingState from '../../learning/components/LoadingState';
import { courseApi } from '../../../services/courseApi';
import { useCourse } from '../../../contexts/CourseContext';
import { useAuth } from '../../../contexts/AuthContext';

const CourseDetailsPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { enroll } = useCourse();
  
  const [course, setCourse] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [courseRes, chaptersRes] = await Promise.all([
          courseApi.getCourseDetails(courseId),
          courseApi.getCourseChapters(courseId)
        ]);
        setCourse(courseRes?.data?.data ?? null);
        const rawChapters = chaptersRes?.data?.data;
        setChapters(Array.isArray(rawChapters) ? rawChapters : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [courseId]);

  const handleEnroll = async () => {
    if (!user) return navigate('/login');
    if (String(user?.role || '').toLowerCase() !== 'student') return alert('Only students can enroll in courses.');
    
    setEnrolling(true);
    try {
      await enroll(courseId);
      alert('Successfully enrolled!');
      navigate('/student/dashboard');
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || 'Failed to enroll in course.');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <LoadingState message="Loading course details..." />;
  if (!course) return <div className="p-10 text-center text-xl">Course not found.</div>;

  return (
    <div className="pb-20">
      {}
      <div className="bg-slate-900 text-white py-16 -mt-8 mb-12 rounded-b-3xl">
        <div className="max-w-5xl mx-auto px-6">
          <Breadcrumb items={[{ label: 'Courses', path: '/student/classes' }, { label: course.title }]} />
          
          <div className="flex flex-col lg:flex-row gap-10 mt-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 text-sm font-medium text-blue-400 mb-4 uppercase tracking-wider">
                <span>Class {course.classRef?.number}</span>
                <span>•</span>
                <span>{course.subjectRef?.name}</span>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">{course.title}</h1>
              <p className="text-slate-300 text-lg mb-8 leading-relaxed max-w-2xl">{course.description}</p>
              
              <div className="flex flex-wrap items-center gap-6 text-sm text-slate-300 mb-8">
                <span className="flex items-center gap-2"><FiClock /> {course.duration}</span>
                <span className="flex items-center gap-2"><FiBook /> {course.totalChapters} Chapters</span>
                <span className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-full text-slate-200">Level: {course.difficultyLevel}</span>
              </div>
              
              <div className="flex items-center gap-4">
                <Button onClick={handleEnroll} disabled={enrolling} className="px-8 py-3 text-lg">
                  {enrolling ? 'Enrolling...' : 'Enroll Now for Free'}
                </Button>
              </div>
            </div>
            
            {}
            <div className="lg:w-1/3">
              <div className="bg-slate-800 rounded-2xl p-2 shadow-2xl">
                <img 
                  src={course.thumbnail || 'https://images.unsplash.com/photo-1632559648218-c215682855f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'} 
                  alt={course.title} 
                  className="w-full aspect-video object-cover rounded-xl"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {}
      <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Syllabus</h2>
          <div className="space-y-4">
            {chapters.length === 0 ? (
              <p className="text-gray-500">Syllabus is being updated...</p>
            ) : (
              chapters.map((chap, idx) => (
                <div key={chap._id} className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                  <div className="p-5 flex items-center justify-between border-b border-gray-100 bg-gray-50">
                    <h3 className="font-bold text-gray-900 text-lg flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm">{idx + 1}</span>
                      {chap.title}
                    </h3>
                  </div>
                  {chap.topics && chap.topics.length > 0 ? (
                    <ul className="p-4 space-y-3">
                      {chap.topics.map(topic => (
                        <li key={topic._id} className="flex items-center gap-3 text-gray-600">
                          <FiPlay className="text-blue-500" /> {topic.title}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="p-4 text-sm text-gray-500 italic">Topics coming soon.</div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
        
        {}
        <div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm sticky top-24">
            <h3 className="font-bold text-gray-900 text-lg mb-4 border-b border-gray-100 pb-4">Instructor</h3>
            <div className="flex items-center gap-4 mb-4">
              {course.teacherRef?.profileImage ? (
                <img
                  src={course.teacherRef.profileImage}
                  alt={course.teacherRef?.fullName || 'Instructor'}
                  className="w-16 h-16 rounded-full object-cover bg-gray-100 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xl flex items-center justify-center shrink-0">
                  {(course.teacherRef?.fullName || 'Instructor')
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part.charAt(0).toUpperCase())
                    .join('') || 'I'}
                </div>
              )}
              <div>
                <h4 className="font-bold text-gray-900">{course.teacherRef?.fullName || 'EduMentor Instructor'}</h4>
                <p className="text-sm text-gray-500">{course.teacherRef?.qualification || 'Expert Educator'}</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              {course.teacherRef?.bio || 'Dedicated to bringing you the best educational content tailored for your academic success.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailsPage;
