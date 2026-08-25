import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import StudentSidebar from './StudentSidebar';
import StudentNavbar from './StudentNavbar';
import MobileHeader from '../../../components/Navigation/MobileHeader';
import BottomNavigation from '../../../components/Navigation/BottomNavigation';
import InstallPrompt from '../../../components/PWA/InstallPrompt';
import UpdateBanner from '../../../components/PWA/UpdateBanner';

const StudentLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      <UpdateBanner />
      <InstallPrompt />
      
      <StudentSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <div className="hidden md:block">
          <StudentNavbar setIsSidebarOpen={setIsSidebarOpen} />
        </div>
        <MobileHeader onMenuClick={() => setIsSidebarOpen(true)} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scrollbar-hide pb-20 md:pb-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
        <BottomNavigation />
      </div>
    </div>
  );
};

export default StudentLayout;
