import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useCommunication } from '../../../context/CommunicationContext';

const VirtualClassroom = () => {
    const { id: routeRoomId } = useParams();
    const { startMeeting } = useCommunication();
    const [roomIdInput, setRoomIdInput] = useState('');
    const [inSession, setInSession] = useState(false);
    const [starting, setStarting] = useState(false);
    const [error, setError] = useState('');
    const [micEnabled, setMicEnabled] = useState(true);
    const [camEnabled, setCamEnabled] = useState(true);

    const effectiveRoomId = (routeRoomId || roomIdInput).trim();

    const handleStart = async () => {
        if (!effectiveRoomId) {
            setError('Classroom session unavailable without a room ID.');
            return;
        }
        setError('');
        setStarting(true);
        try {
            await startMeeting(effectiveRoomId);
            setInSession(true);
        } catch (e) {
            setError(e?.response?.data?.message || e?.message || 'Failed to start classroom session.');
        } finally {
            setStarting(false);
        }
    };

    if (!inSession) {
        return (
            <div className="p-6 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[60vh]">
                <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md w-full border border-gray-100">
                    <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Virtual Classroom</h2>
                    <p className="text-gray-500 mb-6">Join the session to collaborate with your students in real-time.</p>
                    {!routeRoomId && (
                        <div className="mb-4 text-left">
                            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
                                Classroom session unavailable without a room ID. Enter a valid classroom ID below to start.
                            </p>
                            <input
                                type="text"
                                value={roomIdInput}
                                onChange={(e) => setRoomIdInput(e.target.value)}
                                placeholder="Enter classroom room ID..."
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    )}
                    {error && (
                        <p className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                            {error}
                        </p>
                    )}
                    <button
                        type="button"
                        onClick={handleStart}
                        disabled={!effectiveRoomId || starting}
                        className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-xl font-bold text-lg shadow-md transition"
                    >
                        {starting ? 'Starting...' : 'Start Class Session'}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-64px)] bg-gray-900">
            {}
            <div className="flex-1 flex flex-col p-4 relative">
                <div className="flex-1 bg-black rounded-2xl border border-gray-700 overflow-hidden relative flex items-center justify-center">
                    <div className="text-center px-6">
                        <p className="text-white text-opacity-80 text-xl font-semibold">Room: {effectiveRoomId}</p>
                        <p className="text-gray-400 text-sm mt-2">WebRTC media stream signaling is not connected yet.</p>
                    </div>
                </div>

                {}
                <div className="mt-4 h-20 bg-gray-800 rounded-2xl flex items-center justify-center space-x-6 px-6">
                    <button type="button" onClick={() => setMicEnabled(!micEnabled)} aria-label="Toggle microphone" className={`p-4 rounded-full ${micEnabled ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-red-500 text-white'}`}>
                        {micEnabled ? 
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg> : 
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path></svg>
                        }
                    </button>
                    <button type="button" onClick={() => setCamEnabled(!camEnabled)} aria-label="Toggle camera" className={`p-4 rounded-full ${camEnabled ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-red-500 text-white'}`}>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                    </button>
                    <button type="button" disabled title="Screen sharing unavailable" aria-label="Screen sharing unavailable" className="p-4 rounded-full bg-gray-700 text-gray-400 cursor-not-allowed">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                    </button>
                    <button type="button" onClick={() => setInSession(false)} className="p-4 rounded-full bg-red-600 text-white hover:bg-red-700 font-bold px-8">
                        End Class
                    </button>
                </div>
            </div>

            {}
            <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
                <div className="flex border-b border-gray-700">
                    <div className="flex-1 py-4 font-bold text-white border-b-2 border-blue-500 text-center">Session Info</div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 text-sm text-gray-400">
                    <p>Live classroom chat and participant roster are unavailable until real-time signaling is connected.</p>
                </div>
            </div>
        </div>
    );
};

export default VirtualClassroom;
