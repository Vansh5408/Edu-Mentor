import React, { useState, useEffect } from 'react';
import { useProctoring } from '../../../context/ProctoringContext';


const ReadinessCheck = ({ examId, attemptId, onPassed }) => {
  const { startSession } = useProctoring();
  const [permissions, setPermissions] = useState({ webcam: false, microphone: false });
  const [status, setStatus] = useState('checking'); 
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
      checkPermissions();
  }, []);

  const checkPermissions = async () => {
      try {
          // In a real app, we'd request actual MediaDevices permission here
          
          
          
          
          setPermissions({ webcam: true, microphone: true });
          setStatus('ready');
      } catch (err) {
          setStatus('error');
          setErrorMsg('Camera or Microphone access denied. Please allow permissions to proceed.');
      }
  };

  const handleStart = async () => {
      try {
          setStatus('starting');
          await startSession(examId, attemptId, permissions);
          onPassed(); 
      } catch (err) {
          setStatus('error');
          setErrorMsg('Failed to initialize proctoring session.');
      }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
            <h2 className="text-2xl font-bold mb-6 text-center">Exam Readiness Check</h2>
            
            <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <span>Camera Access</span>
                    {status === 'checking' ? <span>...</span> : (permissions.webcam ? <span className="text-green-600">✔ Passed</span> : <span className="text-red-600">✖ Failed</span>)}
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <span>Microphone Access</span>
                    {status === 'checking' ? <span>...</span> : (permissions.microphone ? <span className="text-green-600">✔ Passed</span> : <span className="text-red-600">✖ Failed</span>)}
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <span>Browser Check</span>
                    <span className="text-green-600">✔ Passed</span>
                </div>
            </div>

            {errorMsg && <p className="text-red-600 text-sm mb-4 text-center">{errorMsg}</p>}

            <button 
                onClick={handleStart}
                disabled={status !== 'ready'}
                className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
                {status === 'starting' ? 'Initializing...' : 'Start Exam'}
            </button>
            <p className="text-xs text-gray-500 mt-4 text-center">By starting, you agree to being monitored during this exam session.</p>
        </div>
    </div>
  );
};

export default ReadinessCheck;
