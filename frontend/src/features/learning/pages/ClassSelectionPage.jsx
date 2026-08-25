import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMonitor, FiLayers, FiCompass } from 'react-icons/fi';
import { useLearning } from '../contexts/LearningContext';
import Breadcrumb from '../components/Breadcrumb';
import ClassCard from '../components/ClassCard';

const classes = [
  { id: '6', name: '6', subjects: 5, courses: 24, desc: 'Foundation concepts across Mathematics, Science, and English.', icon: <FiCompass /> },
  { id: '7', name: '7', subjects: 5, courses: 28, desc: 'Building on basics with more advanced problem solving.', icon: <FiLayers /> },
  { id: '8', name: '8', subjects: 6, courses: 32, desc: 'Preparation for higher studies with introduced complexities.', icon: <FiMonitor /> },
  { id: '9', name: '9', subjects: 6, courses: 40, desc: 'Board prep foundations begin here. High focus on Sciences.', icon: <FiCompass /> },
  { id: '10', name: '10', subjects: 6, courses: 45, desc: 'Board Exam year. Comprehensive revision and detailed lessons.', icon: <FiLayers /> },
  { id: '11', name: '11', subjects: 5, courses: 50, desc: 'Stream selection. Deep dives into Physics, Chemistry, Math, Bio.', icon: <FiMonitor /> },
  { id: '12', name: '12', subjects: 5, courses: 55, desc: 'Final Board Exams and competitive exam prep materials.', icon: <FiCompass /> },
];

const ClassSelectionPage = () => {
  const navigate = useNavigate();
  const { setSelectedClass } = useLearning();

  useEffect(() => {
    
    setSelectedClass(null);
  }, [setSelectedClass]);

  const handleClassSelect = (classId) => {
    setSelectedClass(classId);
    navigate(`/student/subjects/${classId}`);
  };

  return (
    <div className="pb-10">
      <Breadcrumb items={[{ label: 'Select Class' }]} />
      
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">What class are you in?</h1>
        <p className="text-gray-500">Select your current class to explore tailored subjects and courses.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {classes.map(cls => (
          <ClassCard
            key={cls.id}
            className={cls.name}
            description={cls.desc}
            subjectCount={cls.subjects}
            courseCount={cls.courses}
            icon={cls.icon}
            onClick={() => handleClassSelect(cls.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default ClassSelectionPage;
