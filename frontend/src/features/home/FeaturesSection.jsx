import React from 'react';
import SectionHeading from '../../components/home/SectionHeading';
import FeatureCard from '../../components/home/FeatureCard';
import { FiVideo, FiCheckCircle, FiTrendingUp, FiBookOpen, FiUsers, FiAward } from 'react-icons/fi';

const features = [
  { title: "Interactive Video Lessons", description: "Learn complex concepts easily with engaging, high-quality video tutorials.", icon: <FiVideo /> },
  { title: "Chapter-wise Learning", description: "Structured curriculum designed to follow standard academic board guidelines.", icon: <FiBookOpen /> },
  { title: "Practice Quizzes", description: "Test your knowledge instantly with auto-graded quizzes after every lesson.", icon: <FiCheckCircle /> },
  { title: "Progress Analytics", description: "Track your watch time, quiz scores, and completion rate from your dashboard.", icon: <FiTrendingUp /> },
  { title: "Teacher Guidance", description: "Learn directly from experienced educators dedicated to your success.", icon: <FiUsers /> },
  { title: "Leaderboards & Rewards", description: "Stay motivated by competing with peers globally on the live leaderboard.", icon: <FiAward /> },
];

const FeaturesSection = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading 
          title="Why Choose EduMentor?" 
          subtitle="We provide a comprehensive digital learning ecosystem tailored for student success." 
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
          {features.map((feat, idx) => (
            <FeatureCard key={idx} title={feat.title} description={feat.description} icon={feat.icon} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
