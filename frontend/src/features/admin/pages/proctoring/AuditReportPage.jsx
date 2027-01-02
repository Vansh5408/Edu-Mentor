import React, { useEffect, useState } from 'react';
import api from "../../../../services/apiClient";

const AuditReportPage = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        api.get('/proctoring/reports')
            .then(res => {
                if (!active) return;
                const data = res?.data?.data;
                setReports(Array.isArray(data) ? data : []);
            })
            .catch(err => {
                if (!active) return;
                console.error(err);
                setError(err.response?.data?.message || err.message || 'Unable to load exam audit reports.');
                setReports([]);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, []);

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Exam Audit Reports</h1>
            {error && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                    {error}
                </div>
            )}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                {loading ? (
                    <div className="p-6 text-center text-gray-500">Loading audit reports...</div>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tab Switches</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {reports.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-sm text-gray-500">
                                        {error ? 'Unable to display audit reports.' : 'No audit reports found.'}
                                    </td>
                                </tr>
                            ) : (
                                reports.map((r, idx) => {
                                    const trustScore = Math.min(100, Math.max(0, Number(r?.summary?.trustScore ?? 0) || 0));
                                    const tabSwitches = r?.summary?.tabSwitches ?? 0;
                                    const status = String(r?.status || 'unknown');
                                    return (
                                        <tr key={r._id || idx}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {r?.studentId?.name || r?.studentId?._id || (typeof r?.studentId === 'string' ? r.studentId : 'Unknown')}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                <div className="flex items-center">
                                                    <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                                        <div className={`h-2 rounded-full ${trustScore > 80 ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${trustScore}%` }}></div>
                                                    </div>
                                                    {trustScore}%
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{tabSwitches}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${status.toLowerCase() === 'clean' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {status.toUpperCase()}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AuditReportPage;
