import React from 'react';
import { motion } from 'framer-motion';
import Button from '../../components/Button/Button';
import { Link } from 'react-router-dom';

const TeacherSection = () => {
  return (
    <section className="py-20 bg-blue-600 text-white relative overflow-hidden">
      {}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M0 40V0H40V40z" fill="none" stroke="currentColor" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-6">Are you a passionate educator?</h2>
          <p className="text-xl text-blue-100 mb-10">
            Join EduMentor to build courses, create quizzes, and shape the future of millions of students across the globe. We provide the tools, you provide the knowledge.
          </p>
          <Link to="/register/teacher">
            <Button className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 text-lg font-bold rounded-full shadow-xl">
              Become an Instructor Today
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherSection;
