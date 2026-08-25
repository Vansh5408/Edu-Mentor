import React, { useState, useEffect } from 'react';
import { FiDownload } from 'react-icons/fi';

const InstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      
      e.preventDefault();
      
      setDeferredPrompt(e);
      
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        console.log('User accepted the A2HS prompt');
      } else {
        console.log('User dismissed the A2HS prompt');
      }
      setDeferredPrompt(null);
      setShowPrompt(false);
    }
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 transform -translate-x-1/2 z-50 w-11/12 md:w-[400px]">
      <div className="bg-slate-900 text-white rounded-xl shadow-2xl p-4 flex items-center justify-between">
        <div className="flex-1">
          <h4 className="font-semibold text-sm">Get the EduMentor App</h4>
          <p className="text-xs text-slate-300 mt-0.5">Install for a faster, offline experience.</p>
        </div>
        <div className="flex items-center gap-3 ml-4">
          <button 
            onClick={() => setShowPrompt(false)}
            className="text-xs text-slate-400 hover:text-white"
          >
            Not now
          </button>
          <button 
            onClick={handleInstallClick}
            className="flex items-center gap-1.5 bg-primary hover:bg-primary-dark text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
          >
            <FiDownload /> Install
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstallPrompt;
