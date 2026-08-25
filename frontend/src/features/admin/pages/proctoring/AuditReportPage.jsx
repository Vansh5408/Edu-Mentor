import React, { useEffect, useState } from 'react';
import api from "../../../../services/apiClient";

const AuditReportPage = () => {
    const [reports, setReports] = useState([]);

    useEffect(() => {
        api.get('/proctoring/reports')
           .then(res => setReports(res.data.data))
           .catch(err => console.error(err));
    }, []);

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Exam Audit Reports</h1>
            <div className="bg-white shadow rounded-lg overflow-hidden">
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
                        {reports.map(r => (
                            <tr key={r._id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {r.studentId?.name || r.studentId?._id || 'Unknown'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <div className="flex items-center">
                                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                            <div className={`h-2 rounded-full ${r.summary.trustScore > 80 ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${r.summary.trustScore}%` }}></div>
                                        </div>
                                        {r.summary.trustScore}%
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{r.summary.tabSwitches}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${r.status === 'clean' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {r.status.toUpperCase()}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AuditReportPage;
