import React, { useState, useEffect, useCallback } from 'react';
import { useProctoring } from '../../../context/ProctoringContext';


const ReadinessCheck = ({ examId, attemptId, onPassed }) => {
  const { startSession } = useProctoring();
  const [permissions, setPermissions] = useState({ webcam: false, microphone: false });
  const [status, setStatus] = useState('checking');
  const [errorMsg, setErrorMsg] = useState('');

  const checkPermissions = useCallback(async () => {
    setStatus('checking');
    setErrorMsg('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setPermissions({ webcam: false, microphone: false });
      setStatus('error');
      setErrorMsg('Camera and microphone access is not supported in this browser or context.');
      return;
    }

    let stream = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      const hasVideo = stream.getVideoTracks().length > 0;
      const hasAudio = stream.getAudioTracks().length > 0;
      setPermissions({ webcam: hasVideo, microphone: hasAudio });
      if (hasVideo && hasAudio) {
        setStatus('ready');
      } else {
        setStatus('error');
        setErrorMsg('Both camera and microphone devices are required to start the exam.');
      }
    } catch (err) {
      setPermissions({ webcam: false, microphone: false });
      setStatus('error');
      setErrorMsg(
        err?.name === 'NotAllowedError'
          ? 'Camera or microphone access denied. Please allow permissions and retry.'
          : err?.message || 'Unable to access camera or microphone. Please check your devices.'
      );
    } finally {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    }
  }, []);

  useEffect(() => {
    checkPermissions();
  }, [checkPermissions]);

  const handleStart = async () => {
    try {
      setStatus('starting');
      setErrorMsg('');
      await startSession(examId, attemptId, permissions);
      onPassed();
    } catch (err) {
      setStatus('error');
      setErrorMsg(err?.response?.data?.message || err?.message || 'Failed to initialize proctoring session.');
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
                    <span className={navigator.mediaDevices?.getUserMedia ? 'text-green-600' : 'text-red-600'}>
                        {navigator.mediaDevices?.getUserMedia ? '✔ Passed' : '✖ Unsupported'}
                    </span>
                </div>
            </div>

            {errorMsg && <p className="text-red-600 text-sm mb-4 text-center">{errorMsg}</p>}

            <div className="space-y-3">
              {status === 'error' && (
                <button
                  type="button"
                  onClick={checkPermissions}
                  className="w-full py-2.5 bg-gray-100 text-gray-800 rounded-lg font-semibold hover:bg-gray-200"
                >
                  Retry Permission Check
                </button>
              )}
              <button
                  type="button"
                  onClick={handleStart}
                  disabled={status !== 'ready'}
                  className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                  {status === 'starting' ? 'Initializing...' : 'Start Exam'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-4 text-center">By starting, you agree to being monitored during this exam session.</p>
        </div>
    </div>
  );
};

export default ReadinessCheck;
