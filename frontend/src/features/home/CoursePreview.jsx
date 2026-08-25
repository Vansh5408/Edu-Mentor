import React from 'react';
import SectionHeading from '../../components/home/SectionHeading';
import CourseCard from '../../components/home/CourseCard';
import Button from '../../components/Button/Button';
import { Link } from 'react-router-dom';

const mockCourses = [
  { id: 1, title: 'Complete Mathematics for Class 10', subject: 'Mathematics', class: '10', chapters: 15, teacher: 'Dr. Sharma', rating: 4.9, img: 'https://images.unsplash.com/photo-1632559648218-c215682855f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80' },
  { id: 2, title: 'Advanced Physics: Motion & Gravity', subject: 'Science', class: '11', chapters: 12, teacher: 'Prof. Verma', rating: 4.8, img: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80' },
  { id: 3, title: 'English Grammar Masterclass', subject: 'English', class: '8', chapters: 20, teacher: 'Ms. Anita', rating: 4.7, img: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80' },
];

const CoursePreview = () => {
  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <SectionHeading 
            title="Featured Courses" 
            subtitle="Explore our top-rated courses taught by expert educators." 
            centered={false}
          />
          <Link to="/courses" className="mb-4">
            <Button variant="secondary">View All Courses</Button>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {mockCourses.map(course => (
            <CourseCard 
              key={course.id}
              title={course.title}
              thumbnail={course.img}
              className={course.class}
              subject={course.subject}
              chapterCount={course.chapters}
              teacher={course.teacher}
              rating={course.rating}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default CoursePreview;
