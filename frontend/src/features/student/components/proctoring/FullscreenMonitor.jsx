import React, { useEffect, useState } from 'react';
import { useProctoring } from '../../../../context/ProctoringContext';

const FullscreenMonitor = ({ children }) => {
    const { status, config, recordEvent } = useProctoring();
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        if (status === 'active' && config?.requireFullscreen) {
            const handleFullscreenChange = () => {
                if (!document.fullscreenElement) {
                    setIsFullscreen(false);
                    recordEvent('fullscreen_exit');
                } else {
                    setIsFullscreen(true);
                }
            };

            document.addEventListener('fullscreenchange', handleFullscreenChange);
            
            
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => {
                    console.error("Error attempting to enable full-screen mode:", err.message);
                });
            } else {
                setIsFullscreen(true);
            }

            return () => {
                document.removeEventListener('fullscreenchange', handleFullscreenChange);
            };
        }
    }, [status, config, recordEvent]);

    const enforceFullscreen = () => {
        document.documentElement.requestFullscreen().catch(err => {
            console.error("Error attempting to enable full-screen mode:", err.message);
        });
    };

    if (status === 'active' && config?.requireFullscreen && !isFullscreen) {
        return (
            <div className="fixed inset-0 bg-gray-900 bg-opacity-90 flex items-center justify-center z-50">
                <div className="bg-white p-8 rounded-lg max-w-md text-center shadow-xl">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">Fullscreen Required</h2>
                    <p className="text-gray-700 mb-6">You have exited fullscreen mode. This has been logged. You must return to fullscreen to continue the exam.</p>
                    <button onClick={enforceFullscreen} className="px-6 py-3 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700">
                        Return to Fullscreen
                    </button>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};

export default FullscreenMonitor;
