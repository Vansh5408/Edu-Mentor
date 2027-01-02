import React from 'react';
import { useMonitoring } from '../../context/MonitoringContext';
import { Cpu, Zap, DollarSign, Activity, AlertCircle } from 'lucide-react';

const AIMonitoringDashboard = () => {
  const { aiData, loading } = useMonitoring();

  if (loading) return <div className="p-8 text-center text-gray-500">Loading AI Observability Data...</div>;

  const usage = aiData?.usage || {};
  const reliability = aiData?.reliability || {};
  const totalTokens = Number(usage.totalTokens) || 0;
  const totalCost = Number(usage.totalCost) || 0;
  const avgLatency = Number(usage.avgLatency) || 0;
  const errorRate = Number(reliability.errorRate) || 0;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Cpu className="w-8 h-8 mr-3 text-purple-600" />
            AI Platform Observability
          </h1>
          <p className="text-gray-500 mt-2">Monitor LLM performance, token usage costs, latency, and safety violations.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Total Tokens Used</h3>
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {totalTokens.toLocaleString()}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Est. Compute Cost</h3>
            <div className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            ${totalCost.toFixed(2)}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Avg Inference Latency</h3>
            <div className="w-10 h-10 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {Math.round(avgLatency)} ms
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Inference Error Rate</h3>
            <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-red-500">
            {errorRate.toFixed(2)}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 h-80 flex items-center justify-center flex-col">
          <div className="text-center text-gray-400">
            <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Token Usage Over Time</p>
            <p className="text-sm">Implement with Recharts</p>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col">
          <div className="p-6 border-b border-gray-100 dark:border-gray-700">
            <h3 className="font-bold text-gray-900 dark:text-white">Recent Safety Blocks</h3>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-12">
            <ShieldCheck className="w-12 h-12 mb-3 text-green-500" />
            <p>No recent content safety violations.</p>
          </div>
        </div>
      </div>
    </div>
  );
};


const ShieldCheck = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
);

export default AIMonitoringDashboard;
