import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLearning } from '../contexts/LearningContext';
import Breadcrumb from '../components/Breadcrumb';
import SubjectCard from '../components/SubjectCard';
import LoadingState from '../components/LoadingState';
import { FiBookOpen, FiGlobe, FiPenTool, FiMonitor } from 'react-icons/fi';
import { FaFlask, FaCalculator } from 'react-icons/fa';

const subjectsList = [
  { id: 'Mathematics', name: 'Mathematics', chapters: 15, courses: 4, progress: 65, icon: <FaCalculator /> },
  { id: 'Science', name: 'Science', chapters: 12, courses: 3, progress: 40, icon: <FaFlask /> },
  { id: 'English', name: 'English', chapters: 20, courses: 2, progress: 90, icon: <FiBookOpen /> },
  { id: 'Social Science', name: 'Social Science', chapters: 18, courses: 2, progress: 10, icon: <FiGlobe /> },
  { id: 'Hindi', name: 'Hindi', chapters: 10, courses: 1, progress: 0, icon: <FiPenTool /> },
  { id: 'Computer Science', name: 'Computer Science', chapters: 8, courses: 2, progress: 0, icon: <FiMonitor /> },
];

const SubjectSelectionPage = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const { selectedClass, setSelectedClass, setSelectedSubject } = useLearning();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    
    if (!selectedClass) setSelectedClass(classId);
    setSelectedSubject(null);
    
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [classId, selectedClass, setSelectedClass, setSelectedSubject]);

  const handleSubjectSelect = (subjectName) => {
    setSelectedSubject(subjectName);
    navigate(`/student/courses/${classId}/${encodeURIComponent(subjectName)}`);
  };

  if (loading) return <LoadingState message="Loading subjects..." />;

  return (
    <div className="pb-10">
      <Breadcrumb items={[
        { label: `Class ${classId}`, path: '/student/classes' },
        { label: 'Select Subject' }
      ]} />
      
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Class {classId} Subjects</h1>
        <p className="text-gray-500">Pick a subject to view available courses, chapters, and your progress.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {subjectsList.map(sub => (
          <SubjectCard
            key={sub.id}
            subjectName={sub.name}
            icon={sub.icon}
            chapterCount={sub.chapters}
            courseCount={sub.courses}
            progress={sub.progress}
            onClick={() => handleSubjectSelect(sub.name)}
          />
        ))}
      </div>
    </div>
  );
};

export default SubjectSelectionPage;
