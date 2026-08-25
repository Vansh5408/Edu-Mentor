import React from 'react';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiClock, FiBarChart2 } from 'react-icons/fi';
import Button from '../../components/Button/Button';
import { Link } from 'react-router-dom';

const QuizFeature = () => {
  return (
    <section className="py-20 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="w-full lg:w-1/2"
          >
            <div className="relative">
              {}
              <div className="bg-gray-50 rounded-2xl border border-gray-200 shadow-xl overflow-hidden p-6 relative z-10">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                  <h4 className="font-bold text-gray-800">Science: Chapter 4 Quiz</h4>
                  <span className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1"><FiClock /> 12:45</span>
                </div>
                <div className="mb-6">
                  <p className="text-gray-700 font-medium mb-4">Question 5 of 15: What is the powerhouse of the cell?</p>
                  <div className="space-y-3">
                    {['Nucleus', 'Mitochondria', 'Ribosome', 'Endoplasmic Reticulum'].map((opt, i) => (
                      <div key={i} className={`p-4 rounded-xl border ${i === 1 ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'} flex items-center gap-3 cursor-pointer`}>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${i === 1 ? 'border-blue-500' : 'border-gray-300'}`}>
                          {i === 1 && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>}
                        </div>
                        <span className={i === 1 ? 'text-blue-700 font-medium' : 'text-gray-600'}>{opt}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Button className="w-full">Submit Answer</Button>
              </div>
              {}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-blue-50 rounded-full blur-3xl -z-10"></div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="w-full lg:w-1/2"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Interactive Assessments that Drive Results</h2>
            <p className="text-lg text-gray-600 mb-8">
              Don't just watch videos—validate your knowledge instantly with our smart quiz engine. Designed to identify weak spots and improve retention.
            </p>
            
            <ul className="space-y-6 mb-8">
              {[
                { title: 'Topic-Based Quizzes', desc: 'Take focused quizzes immediately after finishing a topic.' },
                { title: 'Instant Performance Analysis', desc: 'Get detailed reports on your accuracy and time taken.' },
                { title: 'Global Leaderboards', desc: 'Compete with peers and see where you stand locally and globally.' }
              ].map((item, idx) => (
                <li key={idx} className="flex gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl">
                    <FiCheckCircle />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-gray-900 mb-1">{item.title}</h4>
                    <p className="text-gray-600">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
            
            <Link to="/register/student">
              <Button variant="primary" className="px-8 py-3 text-lg">Try a Free Quiz</Button>
            </Link>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default QuizFeature;
