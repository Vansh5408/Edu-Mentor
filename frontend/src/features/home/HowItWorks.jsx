import React from 'react';
import SectionHeading from '../../components/home/SectionHeading';
import { motion } from 'framer-motion';

const steps = [
  { step: '01', title: 'Choose Your Class', desc: 'Select from Class 6 to 12.' },
  { step: '02', title: 'Select a Subject', desc: 'Pick Math, Science, English, etc.' },
  { step: '03', title: 'Learn Concepts', desc: 'Watch engaging video lessons.' },
  { step: '04', title: 'Attempt Quizzes', desc: 'Validate your understanding.' },
];

const HowItWorks = () => {
  return (
    <section className="py-20 bg-gray-900 text-white overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
          <div className="h-1 bg-blue-500 w-24 mx-auto rounded-full"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((item, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="relative text-center p-6"
            >
              <div className="text-6xl font-black text-gray-800 mb-4 opacity-50 absolute top-0 left-1/2 transform -translate-x-1/2 -mt-4 z-0">{item.step}</div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold shadow-lg shadow-blue-900/50">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-gray-400">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      
      {}
      <div className="hidden lg:block absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent transform -translate-y-1/2 z-0"></div>
    </section>
  );
};

export default HowItWorks;
