import React from 'react';
import { useMonitoring } from '../../context/MonitoringContext';
import { Link } from 'react-router-dom';
import { Activity, ShieldCheck, Zap, AlertCircle, TrendingUp, Users, Server, AlertTriangle } from 'lucide-react';

const StatCard = ({ title, value, icon, to, trend }) => (
  <Link to={to} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow group">
    <div className="flex justify-between items-start mb-4">
      <div className="text-gray-500 font-medium">{title}</div>
      <div className="text-gray-400 group-hover:text-blue-500 transition-colors">{icon}</div>
    </div>
    <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{value}</div>
    {trend && <div className="text-sm text-green-500 flex items-center"><TrendingUp className="w-3 h-3 mr-1" /> {trend}</div>}
  </Link>
);

const formatTime = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleTimeString();
};

const PlatformCommandCenter = () => {
  const { dashboardData, loading } = useMonitoring();

  if (loading) return <div className="p-8 text-center text-gray-500">Initializing Command Center...</div>;
  if (!dashboardData) return <div className="p-8 text-center text-red-500">Failed to load platform data.</div>;

  const { health, activeIncidents, businessStats } = dashboardData;
  const safeIncidents = Array.isArray(activeIncidents) ? activeIncidents : [];
  const totalUsers = businessStats?.metrics?.totalUsers;
  const apiLatency = dashboardData?.performance?.p95LatencyMs;
  const servicesMap = health?.components && typeof health.components === 'object' ? Object.values(health.components) : [];
  const healthyServicesCount = servicesMap.filter((c) => c?.status === 'Healthy').length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-gray-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 opacity-20">
          <Globe className="w-64 h-64 text-blue-500 animate-spin-slow" />
        </div>
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-3 flex items-center">
            <Activity className="w-8 h-8 mr-3 text-blue-400" />
            Enterprise Command Center
          </h1>
          <p className="text-gray-400 text-lg">Centralized operational intelligence and observability platform.</p>
        </div>
        
        <div className="relative z-10 flex items-center space-x-4">
          <div className={`px-4 py-2 rounded-xl flex items-center space-x-2 border bg-gray-800/50 backdrop-blur-md ${health?.overallStatus === 'Healthy' ? 'border-green-500/50 text-green-400' : 'border-red-500/50 text-red-400'}`}>
            <div className={`w-3 h-3 rounded-full ${health?.overallStatus === 'Healthy' ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
            <span className="font-bold tracking-wide">SYS: {health?.overallStatus || 'UNKNOWN'}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Students" 
          value={totalUsers != null ? Number(totalUsers).toLocaleString() : '—'} 
          icon={<Users className="w-6 h-6" />}
          to="/admin/monitoring/business"
        />
        <StatCard 
          title="API Latency (p95)" 
          value={apiLatency != null ? `${Math.round(Number(apiLatency))}ms` : '—'} 
          icon={<Zap className="w-6 h-6 text-yellow-500" />}
          to="/admin/monitoring/performance"
        />
        <StatCard 
          title="Active Incidents" 
          value={safeIncidents.length} 
          icon={safeIncidents.length > 0 ? <AlertTriangle className="w-6 h-6 text-red-500" /> : <ShieldCheck className="w-6 h-6 text-green-500" />}
          to="/admin/monitoring/incidents"
        />
        <StatCard 
          title="Healthy Components" 
          value={servicesMap.length > 0 ? `${healthyServicesCount} / ${servicesMap.length}` : '—'} 
          icon={<Server className="w-6 h-6" />}
          to="/admin/monitoring/health"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Active Incidents</h2>
            <Link to="/admin/monitoring/incidents" className="text-sm text-blue-600 font-medium">View All</Link>
          </div>
          <div className="space-y-4">
            {safeIncidents.length === 0 ? (
              <div className="p-8 text-center text-gray-500 border border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
                No active incidents. Systems are operating normally.
              </div>
            ) : (
              safeIncidents.map((incident, idx) => (
                <div key={incident._id || idx} className="p-4 rounded-xl border border-red-100 bg-red-50/50 dark:bg-red-900/10 dark:border-red-900/30 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white flex items-center">
                      <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded font-bold mr-3">{incident.severity}</span>
                      {incident.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Status: {incident.status} • Started {formatTime(incident.startedAt)}</p>
                  </div>
                  <Link to={`/admin/monitoring/incidents/${incident._id}`} className="px-4 py-2 bg-white dark:bg-gray-800 border shadow-sm rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    Manage
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/admin/monitoring/performance" className="flex items-center p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors group border border-transparent hover:border-gray-100 dark:hover:border-gray-700">
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform"><Activity className="w-5 h-5" /></div>
              <div>
                <div className="font-bold text-gray-900 dark:text-white">APM Dashboard</div>
                <div className="text-xs text-gray-500">View performance traces</div>
              </div>
            </Link>
            <Link to="/admin/monitoring/ai" className="flex items-center p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors group border border-transparent hover:border-gray-100 dark:hover:border-gray-700">
              <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform"><Zap className="w-5 h-5" /></div>
              <div>
                <div className="font-bold text-gray-900 dark:text-white">AI Observability</div>
                <div className="text-xs text-gray-500">Monitor token usage & latency</div>
              </div>
            </Link>
            <Link to="/admin/monitoring/errors" className="flex items-center p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors group border border-transparent hover:border-gray-100 dark:hover:border-gray-700">
              <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform"><AlertCircle className="w-5 h-5" /></div>
              <div>
                <div className="font-bold text-gray-900 dark:text-white">Error Tracker</div>
                <div className="text-xs text-gray-500">View unhandled exceptions</div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

const Globe = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
);

export default PlatformCommandCenter;
