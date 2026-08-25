import React from 'react';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import SectionHeading from '../../components/home/SectionHeading';

const AboutPage = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow pt-32 pb-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading title="About EduMentor" subtitle="Our mission is to democratize premium education." />
          <div className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100 mt-12 text-gray-700 leading-relaxed text-lg max-w-4xl mx-auto">
            <p className="mb-6">
              EduMentor was founded with a simple vision: to make high-quality, interactive learning accessible to every student from Class 6 to 12.
            </p>
            <p className="mb-6">
              We believe that traditional education often leaves students behind. By integrating modern video delivery with instant-feedback quizzes and real-time performance analytics, we ensure that no student struggles in silence.
            </p>
            <p>
              Whether you are preparing for your board exams or just trying to understand the basics of algebra, EduMentor provides the tools, the teachers, and the technology to help you succeed.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AboutPage;
