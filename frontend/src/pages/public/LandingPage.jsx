import React from 'react';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import HeroSection from '../../features/home/HeroSection';
import ClassSelection from '../../features/home/ClassSelection';
import SubjectsSection from '../../features/home/SubjectsSection';
import FeaturesSection from '../../features/home/FeaturesSection';
import HowItWorks from '../../features/home/HowItWorks';
import CoursePreview from '../../features/home/CoursePreview';
import QuizFeature from '../../features/home/QuizFeature';
import TeacherSection from '../../features/home/TeacherSection';
import Testimonials from '../../features/home/Testimonials';
import FAQSection from '../../features/home/FAQSection';

const LandingPage = () => {
  return (
    <div className="min-h-screen font-sans">
      <Navbar />
      <main>
        <HeroSection />
        <ClassSelection />
        <SubjectsSection />
        <FeaturesSection />
        <HowItWorks />
        <CoursePreview />
        <QuizFeature />
        <Testimonials />
        <FAQSection />
        <TeacherSection />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
