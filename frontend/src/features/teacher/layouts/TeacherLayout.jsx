import React from 'react';
import { Outlet } from 'react-router-dom';
import TeacherSidebar from '../components/TeacherSidebar';

const TeacherLayout = () => {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      <TeacherSidebar />
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default TeacherLayout;
