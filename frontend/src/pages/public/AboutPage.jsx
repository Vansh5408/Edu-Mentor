import React from 'react';
import { Link } from 'react-router-dom';
import { FiAward, FiBookOpen, FiTarget, FiUsers } from 'react-icons/fi';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import SectionHeading from '../../components/home/SectionHeading';

const AboutPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-grow pt-32 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Mission"
            title="About EduMentor"
            subtitle="Making structured, high-impact CBSE & ICSE preparation accessible to every student."
          />

          <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-slate-200 mt-8 text-slate-700 leading-relaxed text-base sm:text-lg max-w-4xl mx-auto space-y-5">
            <p>
              EduMentor was built around one conviction: students excel when clear explanations, disciplined chapter-wise practice, and instant feedback work together in a single place.
            </p>
            <p>
              Designed for Classes 6 to 12 across both <strong>CBSE</strong> and <strong>ICSE</strong> tracks, our platform pairs educator-authored courses with a dynamic randomized mock test engine backed by compound-indexed MongoDB queries.
            </p>
            <p>
              Students get distraction-free timed exams with step-by-step explanations after submission; teachers manage question banks and track mastery; administrators monitor platform health and growth with role-based access control.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
            {[
              { icon: <FiBookOpen />, title: 'CBSE & ICSE', desc: 'Dual-board syllabus coverage from Class 6 to 12.' },
              { icon: <FiTarget />, title: 'Adaptive Practice', desc: 'Randomized MCQs filtered by chapter & difficulty.' },
              { icon: <FiUsers />, title: 'Role Workspaces', desc: 'Dedicated Student, Teacher & Admin portals.' },
              { icon: <FiAward />, title: 'Instant Mastery', desc: 'Server-side scoring with detailed solutions.' },
            ].map((item) => (
              <div key={item.title} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl mb-4">
                  {item.icon}
                </div>
                <h3 className="font-bold text-slate-900 mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/register/student"
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-colors"
            >
              Start Learning Free
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AboutPage;
