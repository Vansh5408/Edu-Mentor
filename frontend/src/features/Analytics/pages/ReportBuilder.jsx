import React, { useEffect, useState } from 'react';
import { useAnalyticsPlatform } from '../../../context/AnalyticsPlatformContext';

const ReportBuilder = () => {
    const { metrics, fetchMetrics, runReport } = useAnalyticsPlatform();
    const [selectedMetrics, setSelectedMetrics] = useState([]);
    const [reportName, setReportName] = useState('');

    useEffect(() => {
        fetchMetrics();
    }, [fetchMetrics]);

    const handleRun = async (e) => {
        e.preventDefault();
        if (selectedMetrics.length === 0) return alert("Select at least one metric.");
        try {
            await runReport('mock_report_definition_id');
        } catch (e) {
            console.error(e);
        }
    };

    const toggleMetric = (id) => {
        if (selectedMetrics.includes(id)) {
            setSelectedMetrics(selectedMetrics.filter(m => m !== id));
        } else {
            setSelectedMetrics([...selectedMetrics, id]);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Report Builder</h1>

            <form onSubmit={handleRun} className="space-y-8 bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Report Name</label>
                    <input 
                        type="text" 
                        required
                        value={reportName}
                        onChange={(e) => setReportName(e.target.value)}
                        className="w-full border-gray-300 rounded-lg p-3 border focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                        placeholder="e.g. Q3 Student Success Overview" 
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-4">Select Metrics to Include</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {metrics.map(metric => (
                            <label key={metric._id} className={`flex items-start p-4 border rounded-lg cursor-pointer transition-colors ${selectedMetrics.includes(metric._id) ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                                <div className="flex-shrink-0 h-5 w-5 pt-0.5">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedMetrics.includes(metric._id)}
                                        onChange={() => toggleMetric(metric._id)}
                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded" 
                                    />
                                </div>
                                <div className="ml-3">
                                    <span className="block text-sm font-medium text-gray-900">{metric.name}</span>
                                    <span className="block text-xs text-gray-500 mt-1">{metric.description}</span>
                                </div>
                            </label>
                        ))}
                        {metrics.length === 0 && <div className="col-span-2 text-gray-500 py-4 text-center">No metrics available. Please sync Data Warehouse.</div>}
                    </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex justify-end">
                    <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-lg font-bold shadow-md hover:bg-blue-700 transition-colors">
                        Generate & Export Report
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ReportBuilder;
