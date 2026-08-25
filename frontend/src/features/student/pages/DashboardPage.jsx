import React from 'react';
import { motion } from 'framer-motion';
import { FiBookOpen, FiCheckCircle, FiClock, FiStar, FiVideo } from 'react-icons/fi';
import DashboardHeader from '../components/DashboardHeader';
import StatCard from '../components/StatCard';
import CourseCard from '../components/CourseCard';
import ChartCard from '../components/ChartCard';
import ProgressCard from '../components/ProgressCard';
import QuizResultCard from '../components/QuizResultCard';
import ActivityCard from '../components/ActivityCard';
import ProfileCard from '../components/ProfileCard';
import Button from '../../../components/Button/Button';
import { Link } from 'react-router-dom';

const mockActivityData = [
  { label: 'Mon', value: 2.5, active: false },
  { label: 'Tue', value: 3.2, active: false },
  { label: 'Wed', value: 1.8, active: false },
  { label: 'Thu', value: 4.5, active: true },
  { label: 'Fri', value: 2.0, active: false },
  { label: 'Sat', value: 5.5, active: false },
  { label: 'Sun', value: 1.2, active: false },
];

const DashboardPage = () => {
  return (
    <div className="pb-10">
      <DashboardHeader />
      
      {}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Enrolled Courses" value="12" icon={<FiBookOpen />} trend={15} trendLabel="vs last month" colorClass="bg-blue-50 text-blue-600" />
        <StatCard title="Completed Lessons" value="48" icon={<FiCheckCircle />} trend={8} trendLabel="vs last month" colorClass="bg-green-50 text-green-600" />
        <StatCard title="Quiz Avg. Score" value="86%" icon={<FiStar />} trend={5} trendLabel="vs last month" colorClass="bg-yellow-50 text-yellow-600" />
        <StatCard title="Learning Hours" value="32h" icon={<FiClock />} trend={-2} trendLabel="vs last month" colorClass="bg-purple-50 text-purple-600" />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {}
        <div className="lg:col-span-2 space-y-8">
          
          {}
          <div>
            <div className="flex justify-between items-end mb-4">
              <h2 className="text-xl font-bold text-gray-900">Continue Learning</h2>
              <Link to="/student/courses" className="text-blue-600 text-sm font-medium hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CourseCard 
                title="Advanced Mathematics: Algebra"
                subject="Mathematics"
                thumbnail="https://images.unsplash.com/photo-1632559648218-c215682855f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                progress={65}
                completedChapters={8}
                totalChapters={12}
              />
              <CourseCard 
                title="Physics: Motion & Gravity"
                subject="Science"
                thumbnail="https://images.unsplash.com/photo-1532094349884-543bc11b234d?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
                progress={30}
                completedChapters={3}
                totalChapters={10}
              />
            </div>
          </div>
          
          {}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ChartCard title="Weekly Activity" data={mockActivityData} />
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col">
              <h3 className="font-bold text-gray-900 mb-6">Subject Progress</h3>
              <div className="space-y-4">
                <ProgressCard subject="Mathematics" percentage={75} color="bg-blue-600" bg="bg-blue-50" />
                <ProgressCard subject="Science" percentage={45} color="bg-green-600" bg="bg-green-50" />
                <ProgressCard subject="English" percentage={90} color="bg-indigo-600" bg="bg-indigo-50" />
              </div>
            </div>
          </div>
          
          {}
          <div>
            <div className="flex justify-between items-end mb-4">
              <h2 className="text-xl font-bold text-gray-900">Recent Quizzes</h2>
              <Link to="/student/quizzes" className="text-blue-600 text-sm font-medium hover:underline">View All</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <QuizResultCard title="Algebra Fundamentals" subject="Math" score={18} total={20} date="Today" />
              <QuizResultCard title="Newton's Laws" subject="Physics" score={12} total={15} date="Yesterday" />
              <QuizResultCard title="Chemical Reactions" subject="Chemistry" score={8} total={20} date="2 days ago" />
              <QuizResultCard title="Grammar Test" subject="English" score={20} total={20} date="3 days ago" />
            </div>
          </div>

        </div>
        
        {}
        <div className="space-y-8">
          <ProfileCard />
          
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-6">Upcoming</h3>
            <div className="space-y-4">
              <div className="flex gap-4 p-3 bg-red-50 rounded-lg border border-red-100">
                <div className="bg-white px-3 py-1 rounded text-center shadow-sm h-min">
                  <span className="block text-red-600 font-bold text-lg leading-none">12</span>
                  <span className="text-[10px] text-gray-500 font-bold uppercase">Oct</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">Math Mid-Term Exam</h4>
                  <p className="text-xs text-gray-500 mt-1">10:00 AM - 12:00 PM</p>
                </div>
              </div>
              <div className="flex gap-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                <div className="bg-white px-3 py-1 rounded text-center shadow-sm h-min">
                  <span className="block text-blue-600 font-bold text-lg leading-none">15</span>
                  <span className="text-[10px] text-gray-500 font-bold uppercase">Oct</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">Science Project Due</h4>
                  <p className="text-xs text-gray-500 mt-1">Upload via portal</p>
                </div>
              </div>
            </div>
            <Button className="w-full mt-4" variant="secondary">View Calendar</Button>
          </div>
          
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-6">Recent Activity</h3>
            <div className="space-y-0">
              <ActivityCard 
                type="Watched Video" 
                title="Introduction to Trigonometry" 
                timestamp="2 hours ago" 
                icon={<FiVideo />} 
                iconBg="bg-blue-100" 
                iconColor="text-blue-600"
              />
              <ActivityCard 
                type="Attempted Quiz" 
                title="Algebra Fundamentals" 
                timestamp="5 hours ago" 
                icon={<FiCheckCircle />} 
                iconBg="bg-green-100" 
                iconColor="text-green-600"
              />
              <ActivityCard 
                type="Achievement" 
                title="7 Day Streak Reached!" 
                timestamp="Yesterday" 
                icon={<FiStar />} 
                iconBg="bg-yellow-100" 
                iconColor="text-yellow-600"
              />
            </div>
          </div>
          
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
