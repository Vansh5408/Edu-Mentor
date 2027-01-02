import React from 'react';
import { ShieldCheck, HardDrive, AlertTriangle, Activity } from 'lucide-react';
import { useDisasterRecovery } from '../../context/DisasterRecoveryContext';
import { Link } from 'react-router-dom';

const DisasterRecoveryDashboard = () => {
  const { health, backups, snapshots } = useDisasterRecovery();

  const safeBackups = Array.isArray(backups) ? backups : [];
  const safeSnapshots = Array.isArray(snapshots) ? snapshots : [];
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const activeBackups = safeBackups.filter((b) => b?.status === 'Running').length;
  const recentFailedBackups = safeBackups.filter((b) => {
    if (b?.status !== 'Failed') return false;
    const ts = b.createdAt || b.startedAt;
    if (!ts) return false;
    const time = new Date(ts).getTime();
    return Number.isFinite(time) && time > weekAgo;
  }).length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-gradient-to-r from-red-900 to-gray-900 rounded-3xl p-10 text-white shadow-xl">
        <div>
          <h1 className="text-4xl font-bold mb-4">Disaster Recovery & Continuity</h1>
          <p className="text-red-200 text-lg max-w-2xl">
            Monitor system health, manage automated backups, and orchestrate rapid recovery procedures.
          </p>
        </div>
        <div className="hidden md:block">
          <ShieldCheck className="w-32 h-32 text-red-400/50" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">System Health</h3>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              health?.overallStatus === 'Healthy' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
            }`}>
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {health?.overallStatus || 'Unknown'}
          </div>
          <p className="text-sm text-gray-500 mt-2">Primary datacenter</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Available Snapshots</h3>
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <HardDrive className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {snapshots?.length || 0}
          </div>
          <p className="text-sm text-gray-500 mt-2">Ready for restore</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Active Backups</h3>
            <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {activeBackups}
          </div>
          <p className="text-sm text-gray-500 mt-2">Jobs running now</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium">Failed Backups (7d)</h3>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              recentFailedBackups > 0 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
            }`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">
            {recentFailedBackups}
          </div>
          <p className="text-sm text-gray-500 mt-2">Requires attention</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/admin/disaster/backups" className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow group block">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">Backup Management</h2>
          <p className="text-gray-500">Configure automated backup policies, view backup history, and trigger manual database or filesystem backups.</p>
        </Link>
        <Link to="/admin/disaster/snapshots" className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow group block">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">Snapshot Center</h2>
          <p className="text-gray-500">View available point-in-time snapshots and execute safe data restoration procedures.</p>
        </Link>
        <Link to="/admin/disaster/plans" className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow group block">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">Recovery Planning</h2>
          <p className="text-gray-500">Define Disaster Recovery Plans (DRP), define Recovery Time Objectives (RTO), and execute simulated DR tests.</p>
        </Link>
        <Link to="/admin/disaster/health" className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow group block">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">System Health & Failover</h2>
          <p className="text-gray-500">Monitor microservice health in real-time and configure auto-failover thresholds for high availability.</p>
        </Link>
      </div>
    </div>
  );
};

export default DisasterRecoveryDashboard;
