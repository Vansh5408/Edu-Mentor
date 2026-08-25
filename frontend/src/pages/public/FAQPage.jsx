import React, { useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';

const FAQPage = () => {
  const { faqs, fetchFAQs, loading } = useCMS();

  useEffect(() => {
    fetchFAQs();
  }, [fetchFAQs]);

  if (loading) return <div className="text-center py-20">Loading FAQs...</div>;

  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <h1 className="text-4xl font-bold mb-12 text-center">Frequently Asked Questions</h1>
      <div className="space-y-6">
        {faqs.map((faq) => (
          <div key={faq._id} className="border border-gray-200 rounded-lg p-6 bg-white shadow-sm hover:shadow-md transition">
            <h3 className="text-xl font-semibold mb-2">{faq.question}</h3>
            <p className="text-gray-700">{faq.answer}</p>
          </div>
        ))}
        {faqs.length === 0 && (
          <p className="text-center text-gray-500">No FAQs available at the moment.</p>
        )}
      </div>
    </div>
  );
};

export default FAQPage;
