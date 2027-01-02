import React from 'react';
import { useDisasterRecovery } from '../../context/DisasterRecoveryContext';
import { Activity, Server, Database, Globe, Network, AlertCircle, ShieldCheck } from 'lucide-react';

const SystemHealthDashboard = () => {
  const { health } = useDisasterRecovery();

  if (!health) {
    return <div className="p-8 text-center text-gray-500">Loading system health data...</div>;
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'Healthy': return 'text-green-500 bg-green-100 border-green-200';
      case 'Degraded': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'Down': return 'text-red-600 bg-red-100 border-red-200';
      case 'Maintenance': return 'text-blue-600 bg-blue-100 border-blue-200';
      default: return 'text-gray-500 bg-gray-100 border-gray-200';
    }
  };

  const componentsList = [
    { name: 'Database Cluster', key: 'database', icon: <Database className="w-6 h-6" /> },
    { name: 'Redis Cache', key: 'cache', icon: <Server className="w-6 h-6" /> },
    { name: 'Auth Identity API', key: 'authService', icon: <ShieldCheck className="w-6 h-6" /> },
    { name: 'AI Generation API', key: 'aiService', icon: <Activity className="w-6 h-6" /> },
    { name: 'Object Storage', key: 'storage', icon: <HardDriveIcon className="w-6 h-6" /> },
    { name: 'Integration Hub', key: 'integrationHub', icon: <Network className="w-6 h-6" /> },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Globe className="w-8 h-8 mr-3 text-emerald-500" />
            System Health & Failover
          </h1>
          <p className="text-gray-500 mt-2">Live monitoring of critical infrastructure components and auto-failover status.</p>
        </div>
        
        <div className={`px-4 py-2 rounded-xl border flex items-center space-x-2 ${getStatusColor(health?.overallStatus)}`}>
          {health?.overallStatus === 'Healthy' ? <ShieldCheck className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="font-bold">System Status: {health?.overallStatus || 'Unknown'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {componentsList.map(comp => {
          const cData = health?.components?.[comp.key] || { status: 'Unknown', latencyMs: 0 };
          return (
            <div key={comp.key} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-gray-50 dark:bg-gray-900 rounded-xl flex items-center justify-center text-gray-400">
                  {comp.icon}
                </div>
                <div className={`px-2 py-1 rounded-md text-xs font-bold border ${getStatusColor(cData.status)}`}>
                  {cData.status}
                </div>
              </div>
              
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{comp.name}</h3>
              <p className="text-sm text-gray-500 flex-1">
                Primary node routing active.
              </p>
              
              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center text-sm">
                <span className="text-gray-500">Latency</span>
                <span className={`font-mono ${cData.latencyMs > 500 ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>
                  {cData.latencyMs}ms
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Active Failover Configurations</h2>
        <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <p className="text-gray-700 dark:text-gray-300 font-medium">Auto-failover agent is running and monitoring health checks.</p>
          </div>
          <p className="text-sm text-gray-500">
            If consecutive failure thresholds are met, DNS and load balancer traffic will automatically route to secondary endpoints as configured in the Failover Manager.
          </p>
        </div>
      </div>
    </div>
  );
};


const HardDriveIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="22" x2="2" y1="12" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" x2="6.01" y1="16" y2="16"/><line x1="10" x2="10.01" y1="16" y2="16"/></svg>
);

export default SystemHealthDashboard;
