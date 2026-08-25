import React from 'react';
import SectionHeading from '../../components/home/SectionHeading';
import ClassCard from '../../components/home/ClassCard';
import { motion } from 'framer-motion';

const classesData = [
  { num: 6, subjects: ['Mathematics', 'Science', 'English', 'Social Science'] },
  { num: 7, subjects: ['Mathematics', 'Science', 'English', 'Social Science'] },
  { num: 8, subjects: ['Mathematics', 'Science', 'English', 'Computer'] },
  { num: 9, subjects: ['Mathematics', 'Science', 'English', 'Hindi'] },
  { num: 10, subjects: ['Mathematics', 'Science', 'English', 'Social Science'] },
  { num: 11, subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English'] },
  { num: 12, subjects: ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'Computer'] },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const ClassSelection = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading 
          title="Choose Your Class" 
          subtitle="Tailored learning paths designed specifically for your curriculum." 
        />
        
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {classesData.map((cls, index) => (
            <motion.div key={cls.num} variants={itemVariants} className={index === 6 ? 'sm:col-span-2 lg:col-span-1 lg:col-start-2' : ''}>
              <ClassCard classNumber={cls.num} subjects={cls.subjects} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default ClassSelection;
