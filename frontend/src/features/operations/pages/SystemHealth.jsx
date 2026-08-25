import React, { useEffect } from 'react';
import { useOperations } from '../../../context/OperationsContext';

const SystemHealth = () => {
    const { health, fetchHealth, loading } = useOperations();

    useEffect(() => {
        fetchHealth();
        const interval = setInterval(fetchHealth, 15000); 
        return () => clearInterval(interval);
    }, [fetchHealth]);

    if (loading && !health) return <div className="p-6">Executing Health Checks...</div>;
    if (!health) return <div className="p-6">No health data available.</div>;

    const components = Object.entries(health.components || {});

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">System Health</h1>
                <button onClick={fetchHealth} className="px-4 py-2 bg-blue-50 text-blue-600 rounded font-semibold hover:bg-blue-100 transition">
                    Run Diagnostics Now
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {components.map(([name, data]) => (
                    <div key={name} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${data.status === 'Operational' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                            {data.status === 'Operational' ? (
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                            ) : (
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            )}
                        </div>
                        <h3 className="font-bold text-lg capitalize text-gray-800">{name.replace(/([A-Z])/g, ' $1').trim()}</h3>
                        <p className={`text-sm font-semibold mt-1 ${data.status === 'Operational' ? 'text-green-600' : 'text-red-600'}`}>
                            {data.status}
                        </p>
                        <div className="mt-4 pt-4 border-t w-full flex justify-between text-xs text-gray-500">
                            <span>Latency: {data.latencyMs}ms</span>
                            <span>{new Date(data.lastChecked).toLocaleTimeString()}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SystemHealth;
