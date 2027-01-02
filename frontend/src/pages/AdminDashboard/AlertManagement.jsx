import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMonitoring } from '../../context/MonitoringContext';
import { Bell, AlertTriangle, Plus, Settings } from 'lucide-react';

const AlertManagement = () => {
  const { alerts, loading } = useMonitoring();
  const [showConfig, setShowConfig] = useState(false);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading Alerts...</div>;

  const safeAlerts = Array.isArray(alerts) ? alerts : [];
  const openAlerts = safeAlerts.filter((a) => a?.status === 'Open');

  const formatDateTime = (value) => {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Bell className="w-8 h-8 mr-3 text-orange-500" />
            Alert Management
          </h1>
          <p className="text-gray-500 mt-2">Configure monitoring thresholds and review triggered alert notifications.</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={() => setShowConfig(!showConfig)}
            className="flex items-center space-x-2 text-gray-700 dark:text-gray-200 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 px-4 py-2.5 rounded-xl font-medium transition-colors"
          >
            <Settings className="w-5 h-5" />
            <span>Rules</span>
          </button>
          <button
            type="button"
            disabled
            title="Alert rule creation is not yet available"
            className="flex items-center space-x-2 bg-orange-600/50 text-white px-5 py-2.5 rounded-xl font-medium cursor-not-allowed"
          >
            <Plus className="w-5 h-5" />
            <span>New Alert Rule</span>
          </button>
        </div>
      </div>

      {showConfig && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 rounded-xl p-4 text-sm">
          Alert rule configuration is not yet exposed by the monitoring API. Active alert rules count is shown as unavailable until connected.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-2xl border border-red-100 dark:border-red-900/50">
          <div className="text-red-600 font-medium mb-2 flex items-center"><AlertTriangle className="w-5 h-5 mr-2" /> Open Alerts</div>
          <div className="text-4xl font-bold text-red-700 dark:text-red-500">{openAlerts.length}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="text-gray-500 font-medium mb-2">Total Alerts (24h)</div>
          <div className="text-4xl font-bold text-gray-900 dark:text-white">{safeAlerts.length}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="text-gray-500 font-medium mb-2">Active Rules</div>
          <div className="text-4xl font-bold text-gray-900 dark:text-white">—</div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recent Alert Notifications</h2>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {safeAlerts.map((alert, i) => (
            <div key={alert._id || i} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors flex justify-between items-start">
              <div className="flex items-start">
                <div className={`mt-1 w-10 h-10 rounded-full flex items-center justify-center mr-4 shrink-0 ${
                  alert.severity === 'Critical' ? 'bg-red-100 text-red-600' :
                  alert.severity === 'Warning' ? 'bg-yellow-100 text-yellow-600' :
                  'bg-blue-100 text-blue-600'
                }`}>
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg">{alert.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 mt-1">{alert.message}</p>
                  <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                    <span>{formatDateTime(alert.triggeredAt)}</span>
                    {alert.status === 'Open' && <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-md font-medium text-xs uppercase tracking-wider">Open</span>}
                    {alert.incidentId && (
                      <Link to={`/admin/monitoring/incidents/${alert.incidentId}`} className="text-blue-500 font-medium hover:underline">
                        View Escalated Incident
                      </Link>
                    )}
                  </div>
                </div>
              </div>
              <div>
                {alert.status === 'Open' && (
                  <button
                    type="button"
                    disabled
                    title="Acknowledging alerts is not yet available"
                    className="px-4 py-2 border border-gray-200 dark:border-gray-700 text-gray-400 rounded-lg text-sm font-medium cursor-not-allowed"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            </div>
          ))}
          {safeAlerts.length === 0 && (
            <div className="p-12 text-center text-gray-500">No recent alerts.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertManagement;
