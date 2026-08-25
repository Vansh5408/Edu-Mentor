import React, { useEffect, useState } from 'react';
import { useOperations } from '../../../context/OperationsContext';

const IncidentCenter = () => {
    const { incidents, fetchIncidents, createIncident, loading } = useOperations();
    const [isCreating, setIsCreating] = useState(false);
    const [newIncident, setNewIncident] = useState({ title: '', severity: 'SEV-3', description: '' });

    useEffect(() => {
        fetchIncidents();
    }, [fetchIncidents]);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createIncident(newIncident);
            setIsCreating(false);
            setNewIncident({ title: '', severity: 'SEV-3', description: '' });
        } catch(e) {
            alert('Failed to declare incident');
        }
    };

    if (loading && incidents.length === 0) return <div className="p-6">Loading Incidents...</div>;

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Incident Center</h1>
                <button onClick={() => setIsCreating(!isCreating)} className="px-4 py-2 bg-red-600 text-white rounded font-bold hover:bg-red-700 shadow flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    {isCreating ? 'Cancel' : 'Declare Incident'}
                </button>
            </div>

            {isCreating && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-red-200 mb-8 border-l-4">
                    <h2 className="text-xl font-bold mb-4 text-red-900">Declare Major Incident</h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold mb-1">Title</label>
                            <input required type="text" value={newIncident.title} onChange={e=>setNewIncident({...newIncident, title: e.target.value})} className="w-full border p-2 rounded" placeholder="e.g. Database Connectivity Loss" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold mb-1">Severity</label>
                                <select value={newIncident.severity} onChange={e=>setNewIncident({...newIncident, severity: e.target.value})} className="w-full border p-2 rounded bg-white">
                                    <option value="SEV-1">SEV-1 (Critical Business Impact)</option>
                                    <option value="SEV-2">SEV-2 (Major Feature Broken)</option>
                                    <option value="SEV-3">SEV-3 (Minor Degradation)</option>
                                    <option value="SEV-4">SEV-4 (Cosmetic/Trivial)</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-1">Initial Description</label>
                            <textarea required value={newIncident.description} onChange={e=>setNewIncident({...newIncident, description: e.target.value})} className="w-full border p-2 rounded" rows="3"></textarea>
                        </div>
                        <div className="flex justify-end">
                            <button type="submit" className="px-6 py-2 bg-red-600 text-white rounded font-bold shadow-md">Trigger Page</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="space-y-4">
                {incidents.map(inc => (
                    <div key={inc._id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition">
                        <div>
                            <div className="flex items-center space-x-3 mb-2">
                                <span className={`px-2 py-1 text-xs font-bold rounded ${inc.severity === 'SEV-1' ? 'bg-red-600 text-white' : inc.severity === 'SEV-2' ? 'bg-orange-500 text-white' : 'bg-yellow-400 text-gray-900'}`}>
                                    {inc.severity}
                                </span>
                                <h3 className="font-bold text-lg text-gray-900">{inc.title}</h3>
                            </div>
                            <p className="text-sm text-gray-500">{inc.description}</p>
                        </div>
                        <div className="text-right">
                            <span className={`px-3 py-1 text-sm font-semibold inline-block rounded-full mb-2 ${inc.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                {inc.status}
                            </span>
                            <div className="text-xs text-gray-400">
                                {new Date(inc.startedAt).toLocaleString()}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default IncidentCenter;
