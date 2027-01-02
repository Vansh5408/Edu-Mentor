import React, { useEffect, useState } from 'react';
import { useProctoring } from '../../../../context/ProctoringContext';

const FullscreenMonitor = ({ children }) => {
    const { status, config, recordEvent } = useProctoring();
    const [isFullscreen, setIsFullscreen] = useState(() => Boolean(document.fullscreenElement));
    const [fullscreenError, setFullscreenError] = useState('');

    useEffect(() => {
        if (status === 'active' && config?.requireFullscreen) {
            const handleFullscreenChange = () => {
                if (!document.fullscreenElement) {
                    setIsFullscreen(false);
                    recordEvent('fullscreen_exit');
                } else {
                    setIsFullscreen(true);
                    setFullscreenError('');
                }
            };

            document.addEventListener('fullscreenchange', handleFullscreenChange);
            setIsFullscreen(Boolean(document.fullscreenElement));

            return () => {
                document.removeEventListener('fullscreenchange', handleFullscreenChange);
            };
        }
        return undefined;
    }, [status, config, recordEvent]);

    const enforceFullscreen = async () => {
        setFullscreenError('');
        try {
            if (!document.documentElement.requestFullscreen) {
                setFullscreenError('Fullscreen mode is not supported by this browser.');
                return;
            }
            await document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } catch (err) {
            setFullscreenError(err?.message || 'Unable to enter fullscreen mode. Please try again.');
        }
    };

    if (status === 'active' && config?.requireFullscreen && !isFullscreen) {
        return (
            <div className="fixed inset-0 bg-gray-900 bg-opacity-90 flex items-center justify-center z-50">
                <div className="bg-white p-8 rounded-lg max-w-md text-center shadow-xl">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">Fullscreen Required</h2>
                    <p className="text-gray-700 mb-6">Click the button below to enter fullscreen mode and continue the exam.</p>
                    {fullscreenError && (
                        <p className="text-sm text-red-600 mb-4">{fullscreenError}</p>
                    )}
                    <button type="button" onClick={enforceFullscreen} className="px-6 py-3 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700">
                        Enter Fullscreen
                    </button>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};

export default FullscreenMonitor;
