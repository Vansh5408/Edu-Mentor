import React, { useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import SectionHeading from '../../components/home/SectionHeading';
import FAQAccordion from '../../components/home/FAQAccordion';

const DEFAULT_FAQS = [
  {
    _id: 'default-1',
    question: 'Which boards and classes are supported on EduMentor?',
    answer: 'EduMentor supports CBSE and ICSE curricula for Classes 6 through 12 across core subjects including Mathematics, Physics, Chemistry, Biology, Science, English, and Computer Science.',
  },
  {
    _id: 'default-2',
    question: 'How are randomized practice tests generated?',
    answer: 'Select your board, class, subject, chapter, difficulty, and desired question count. Our backend returns a fresh randomized MCQ set with no duplicates and hides answers until submission.',
  },
  {
    _id: 'default-3',
    question: 'How can teachers join EduMentor?',
    answer: 'Use the Teacher Registration page to create an educator account, then build courses, add MCQs to the question bank, and publish chapter-wise quizzes.',
  },
];

const FAQPage = () => {
  const { faqs, fetchFAQs, loading, error } = useCMS() || {};
  const safeFaqs = Array.isArray(faqs) ? faqs : [];

  useEffect(() => {
    if (fetchFAQs) fetchFAQs();
  }, [fetchFAQs]);

  const displayedFaqs = safeFaqs.length > 0 ? safeFaqs : DEFAULT_FAQS;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow pt-32 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Help Center"
            title="Frequently Asked Questions"
            subtitle="Everything you need to know about courses, mock tests, and accounts."
          />

          {error && (
            <div className="mt-6 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 text-sm text-center">
              Live FAQs could not be loaded ({error}). Showing standard platform answers below.
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 text-slate-500">Loading FAQs...</div>
          ) : (
            <div className="mt-8">
              {displayedFaqs.map((faq, i) => (
                <FAQAccordion key={faq._id || i} question={faq.question} answer={faq.answer} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default FAQPage;
