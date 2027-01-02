import React, { useEffect } from 'react';
import { useIAM } from '../../../context/IAMContext';

const OrganizationDashboard = () => {
    const { organizations, fetchOrganizations, loading, error } = useIAM();
    const safeOrganizations = Array.isArray(organizations) ? organizations : [];

    useEffect(() => {
        fetchOrganizations();
    }, [fetchOrganizations]);

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Enterprise Hierarchy</h1>
                    <p className="text-gray-500 mt-1 text-sm">Manage Organizations, Campuses, and Departments</p>
                </div>
                <button disabled title="Creating organizations is not yet available" className="bg-gray-200 text-gray-500 cursor-not-allowed px-5 py-2 rounded-lg font-semibold text-sm">
                    + Add Organization
                </button>
            </div>

            {error && (
                <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="p-10 text-center text-gray-400">Loading hierarchy...</div>
            ) : safeOrganizations.length === 0 ? (
                <div className="bg-white p-10 rounded-2xl shadow-sm border border-gray-100 text-center">
                    <p className="text-gray-500">No organizations found. Create your root organization to begin.</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {safeOrganizations.map((org, idx) => {
                        const campuses = Array.isArray(org.campuses) ? org.campuses : [];
                        return (
                            <div key={org._id || idx} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                                {}
                                <div className="bg-slate-900 p-5 flex justify-between items-center text-white">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-indigo-500/20 p-2 rounded text-indigo-300">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                                        </div>
                                        <div>
                                            <h2 className="font-bold text-lg">{org.name}</h2>
                                            <p className="text-xs text-slate-400">{org.domain || 'No domain linked'}</p>
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded text-xs font-bold ${org.status === 'Active' ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                                        {org.status || 'Unknown'}
                                    </span>
                                </div>
                                
                                {}
                                <div className="p-6">
                                    <h3 className="font-semibold text-gray-700 mb-4 text-sm flex items-center">
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                                        Linked Campuses
                                    </h3>
                                    {campuses.length === 0 ? (
                                        <p className="text-sm text-gray-400">No campuses linked yet.</p>
                                    ) : (
                                        <div className="space-y-4 border-l-2 border-gray-100 ml-2 pl-4">
                                            {campuses.map((campus, cIdx) => (
                                                <div key={campus._id || cIdx} className="bg-gray-50 border border-gray-100 p-4 rounded-lg relative">
                                                    <div className="absolute -left-4 top-5 w-4 border-t-2 border-gray-100"></div>
                                                    <div className="flex justify-between items-center">
                                                        <h4 className="font-bold text-gray-800 text-sm">{campus.name || 'Campus'}</h4>
                                                        <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">{campus.status || 'Active'}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default OrganizationDashboard;
