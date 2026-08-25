import React from 'react';
import Navbar from '../../components/home/Navbar';
import Footer from '../../components/home/Footer';
import CoursePreview from '../../features/home/CoursePreview';
import ClassSelection from '../../features/home/ClassSelection';

const CoursesPreviewPage = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow pt-24 bg-gray-50">
        {}
        <ClassSelection />
        <CoursePreview />
      </main>
      <Footer />
    </div>
  );
};

export default CoursesPreviewPage;
