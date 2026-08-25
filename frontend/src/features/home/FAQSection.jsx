import React from 'react';
import SectionHeading from '../../components/home/SectionHeading';
import FAQAccordion from '../../components/home/FAQAccordion';

const faqs = [
  { question: "What is EduMentor?", answer: "EduMentor is a premium online learning platform designed specifically for students from Class 6 to Class 12, offering interactive video lessons, notes, and auto-graded quizzes." },
  { question: "Which classes are supported?", answer: "We exclusively support academic curriculums from Class 6 through Class 12. We do not currently offer collegiate or competitive exam-only modules." },
  { question: "How do quizzes work?", answer: "Quizzes are attached to lessons and topics. They are timed, instantly graded, and provide detailed explanations for correct and incorrect answers to help you improve." },
  { question: "Can teachers upload courses?", answer: "Yes! Educators can apply to join EduMentor. Once approved, they have access to a dedicated dashboard to create courses, upload videos via Cloudinary, and manage their students." },
];

const FAQSection = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading 
          title="Frequently Asked Questions" 
          subtitle="Got questions? We've got answers. Check out our most commonly asked questions below." 
        />
        
        <div className="mt-12">
          {faqs.map((faq, idx) => (
            <FAQAccordion key={idx} question={faq.question} answer={faq.answer} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
