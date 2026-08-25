import React from 'react';
import SectionHeading from '../../components/home/SectionHeading';
import SubjectCard from '../../components/home/SubjectCard';
import { FiMonitor, FiBookOpen, FiGlobe, FiFeather, FiPenTool } from 'react-icons/fi';
import { FaFlask, FaCalculator } from 'react-icons/fa';

const subjects = [
  { name: 'Mathematics', icon: <FaCalculator />, color: 'bg-blue-500' },
  { name: 'Science', icon: <FaFlask />, color: 'bg-green-500' },
  { name: 'English', icon: <FiBookOpen />, color: 'bg-indigo-500' },
  { name: 'Social Science', icon: <FiGlobe />, color: 'bg-yellow-500' },
  { name: 'Hindi', icon: <FiPenTool />, color: 'bg-red-500' },
  { name: 'Computer', icon: <FiMonitor />, color: 'bg-purple-500' },
  { name: 'Sanskrit', icon: <FiFeather />, color: 'bg-orange-500' },
];

const SubjectsSection = () => {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading 
          title="Explore Top Subjects" 
          subtitle="Master every concept with specialized courses across all major subjects." 
        />
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {subjects.map((sub, idx) => (
            <SubjectCard key={idx} name={sub.name} icon={sub.icon} color={sub.color} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SubjectsSection;
