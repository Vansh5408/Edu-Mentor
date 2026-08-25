import React from 'react';
import { FiMenu, FiBell, FiSettings } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { ConnectionStatus } from '../Offline/SyncStatus';

const MobileHeader = ({ onMenuClick }) => {
  return (
    <header className="md:hidden sticky top-0 left-0 right-0 bg-white border-b border-gray-100 z-40 pt-safe-top">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-3">
          <button 
            onClick={onMenuClick}
            className="p-2 -ml-2 text-gray-600 hover:text-primary active:bg-gray-100 rounded-full touch-manipulation"
            aria-label="Open Menu"
          >
            <FiMenu className="text-xl" />
          </button>
          <Link to="/" className="font-bold text-lg text-primary tracking-tight">
            EduMentor
          </Link>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="scale-75 origin-right">
            <ConnectionStatus />
          </div>
          <Link 
            to="/notifications"
            className="p-2 text-gray-600 hover:text-primary active:bg-gray-100 rounded-full touch-manipulation relative"
            aria-label="Notifications"
          >
            <FiBell className="text-xl" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default MobileHeader;
