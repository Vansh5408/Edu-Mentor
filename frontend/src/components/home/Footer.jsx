import React from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-10 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-5">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-extrabold text-xl">E</span>
              </div>
              <span className="text-2xl font-extrabold text-white tracking-tight">EduMentor</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-5">
              Empowering CBSE &amp; ICSE students from Class 6 to 12 with structured courses, randomized chapter-wise mock tests, and instant analytics.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
              <span className="px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/20">CBSE</span>
              <span className="px-2.5 py-1 rounded-full bg-violet-500/15 border border-violet-400/20">ICSE</span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/20">Classes 6–12</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-5">Platform</h3>
            <ul className="space-y-3 text-sm">
              <li><Link to="/courses" className="text-slate-400 hover:text-white transition-colors">Explore Courses</Link></li>
              <li><Link to="/student/quizzes" className="text-slate-400 hover:text-white transition-colors">Dynamic Mock Tests</Link></li>
              <li><Link to="/pricing" className="text-slate-400 hover:text-white transition-colors">Pricing &amp; Plans</Link></li>
              <li><Link to="/about" className="text-slate-400 hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/faq" className="text-slate-400 hover:text-white transition-colors">FAQs</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-5">Classes &amp; Roles</h3>
            <ul className="grid grid-cols-2 gap-2.5 text-sm mb-4">
              {[6, 7, 8, 9, 10, 11, 12].map((num) => (
                <li key={num}>
                  <Link
                    to={`/courses?class=${num}`}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    Class {num}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/register/teacher"
              className="inline-block text-sm font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Become an Educator &rarr;
            </Link>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-5">Support</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <FiMail className="text-indigo-400 shrink-0" />
                <span>support@edumentor.in</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FiPhone className="text-indigo-400 shrink-0" />
                <span>+91 800-123-4567</span>
              </li>
              <li className="flex items-start gap-2.5">
                <FiMapPin className="text-indigo-400 shrink-0 mt-0.5" />
                <span>Bengaluru, Karnataka, India</span>
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              <Link to="/contact" className="text-indigo-400 hover:text-indigo-300 font-medium">Contact Us</Link>
              <span className="text-slate-700">&bull;</span>
              <Link to="/announcements" className="text-slate-400 hover:text-white">Announcements</Link>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/80 pt-7 flex flex-col sm:flex-row justify-between items-center gap-4 text-slate-400 text-xs">
          <p>&copy; {new Date().getFullYear()} EduMentor Learning Technologies. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/faq" className="hover:text-white transition-colors">Help Center</Link>
            <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link to="/register/student" className="hover:text-white transition-colors">Student Signup</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
