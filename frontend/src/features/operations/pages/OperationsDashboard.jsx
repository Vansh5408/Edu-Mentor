import React, { useEffect, useRef } from 'react';
import { useOperations } from '../../../context/OperationsContext';

const formatTime = (value) => {
    if (!value) return 'N/A';
    const dt = new Date(value);
    return Number.isNaN(dt.getTime()) ? 'N/A' : dt.toLocaleTimeString();
};

const formatDateTime = (value) => {
    if (!value) return 'N/A';
    const dt = new Date(value);
    return Number.isNaN(dt.getTime()) ? 'N/A' : dt.toLocaleString();
};

const OperationsDashboard = () => {
    const { health, fetchHealth, incidents, fetchIncidents, loading, error } = useOperations();
    const consecutiveErrorsRef = useRef(0);
    const intervalRef = useRef(null);

    useEffect(() => {
        consecutiveErrorsRef.current = 0;
        fetchHealth();
        fetchIncidents();

        intervalRef.current = setInterval(() => {
            if (consecutiveErrorsRef.current >= 3) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
                return;
            }
            fetchHealth();
        }, 30000);

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [fetchHealth, fetchIncidents]);

    useEffect(() => {
        if (error) {
            consecutiveErrorsRef.current += 1;
            if (consecutiveErrorsRef.current >= 3 && intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        } else if (health) {
            consecutiveErrorsRef.current = 0;
        }
    }, [error, health]);

    if (loading && !health) return <div className="p-6">Loading SRE Dashboard...</div>;

    const safeIncidents = Array.isArray(incidents) ? incidents : [];
    const activeIncidents = safeIncidents.filter(i => i.status !== 'Resolved');

    const apiAvailability = health?.slos?.apiAvailability;
    const dbUptime = health?.slos?.dbUptime;
    const p99Latency = health?.slos?.p99LatencyMs;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Operations Command Center</h1>
                    <p className="text-gray-500 mt-1">Real-time SRE & Platform Health Monitoring</p>
                </div>
            </div>

            {error && (
                <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                    Unable to refresh platform health metrics: {error}
                </div>
            )}

            {}
            <div className={`p-4 rounded-lg flex items-center justify-between shadow-sm ${health?.overallStatus === 'Healthy' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <div className="flex items-center">
                    <div className={`h-4 w-4 rounded-full mr-3 ${health?.overallStatus === 'Healthy' ? 'bg-green-500 animate-pulse' : 'bg-red-500 animate-ping'}`}></div>
                    <span className="font-bold text-lg">{health?.overallStatus === 'Healthy' ? 'All Systems Operational' : 'Active System Degradation'}</span>
                </div>
                <div className="text-sm text-gray-500">
                    Last Checked: {health ? formatTime(health.timestamp) : 'N/A'}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                
                {}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-bold mb-4 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                        Active Incidents ({activeIncidents.length})
                    </h2>
                    
                    {activeIncidents.length === 0 ? (
                        <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-dashed">
                            No ongoing incidents. Error budget is intact.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {activeIncidents.map(inc => (
                                <div key={inc._id} className="p-4 border-l-4 border-red-500 bg-red-50 rounded shadow-sm">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-red-900">{inc.title}</h3>
                                            <p className="text-sm text-red-700 mt-1">{inc.severity} - {inc.status}</p>
                                        </div>
                                        <span className="text-xs text-gray-500">{formatDateTime(inc.startedAt)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
                    <h2 className="text-xl font-bold mb-4">Core SLOs</h2>
                    
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="font-semibold text-gray-700">API Availability (30d)</span>
                            <span className="font-bold text-gray-700">{apiAvailability !== undefined ? `${apiAvailability}%` : 'N/A'}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-green-500 h-2 rounded-full" style={{width: `${apiAvailability !== undefined ? Math.min(100, Math.max(0, Number(apiAvailability) || 0)) : 0}%`}}></div>
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="font-semibold text-gray-700">Database Uptime (30d)</span>
                            <span className="font-bold text-gray-700">{dbUptime !== undefined ? `${dbUptime}%` : 'N/A'}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-green-500 h-2 rounded-full" style={{width: `${dbUptime !== undefined ? Math.min(100, Math.max(0, Number(dbUptime) || 0)) : 0}%`}}></div>
                        </div>
                    </div>

                    <div className="pt-4 border-t">
                        <div className="flex justify-between text-sm mb-1">
                            <span className="font-semibold text-gray-700">P99 Latency</span>
                            <span className="font-bold text-gray-700">{p99Latency !== undefined ? `${p99Latency}ms` : 'N/A'}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-yellow-500 h-2 rounded-full" style={{width: `${p99Latency !== undefined ? Math.min(100, Math.max(0, (Number(p99Latency) || 0) / 5)) : 0}%`}}></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OperationsDashboard;
