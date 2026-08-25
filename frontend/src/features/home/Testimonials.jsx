import React from 'react';
import SectionHeading from '../../components/home/SectionHeading';
import TestimonialCard from '../../components/home/TestimonialCard';

const testimonials = [
  { name: 'Rahul S.', cls: '10', rating: 5, feedback: 'The interactive quizzes after every video completely changed how I study. I scored 95% in my Science boards!' },
  { name: 'Priya M.', cls: '12', rating: 5, feedback: 'EduMentor made complex physics concepts incredibly simple. The teachers are top-notch and always available for guidance.' },
  { name: 'Amit K.', cls: '8', rating: 4, feedback: 'I love the leaderboard! It keeps me motivated to attempt more quizzes and climb higher every week.' },
];

const Testimonials = () => {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading 
          title="What Our Students Say" 
          subtitle="Don't just take our word for it. Hear from students who transformed their grades with EduMentor." 
        />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {testimonials.map((t, i) => (
            <TestimonialCard key={i} {...t} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
