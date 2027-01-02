import React, { useState } from 'react';
import { useMonitoring } from '../../context/MonitoringContext';
import { ShieldAlert, Plus, MessageSquare, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const IncidentCenter = () => {
  const { incidents, loading } = useMonitoring();
  const [filterStatus, setFilterStatus] = useState('Active');

  if (loading) return <div className="p-8 text-center text-gray-500">Loading Incidents...</div>;

  const safeIncidents = Array.isArray(incidents) ? incidents : [];
  const filteredIncidents = safeIncidents.filter((inc) => {
    if (filterStatus === 'Active') return inc?.status !== 'Resolved';
    if (filterStatus === 'Resolved') return inc?.status === 'Resolved';
    return true;
  });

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
            <ShieldAlert className="w-8 h-8 mr-3 text-red-600" />
            Incident Center
          </h1>
          <p className="text-gray-500 mt-2">Manage ongoing incidents, assign responders, and conduct post-mortems.</p>
        </div>
        <button
          type="button"
          disabled
          title="Declaring incidents manually is not yet available"
          className="flex items-center space-x-2 bg-red-600/50 text-white px-5 py-2.5 rounded-xl font-medium cursor-not-allowed"
        >
          <Plus className="w-5 h-5" />
          <span>Declare Incident</span>
        </button>
      </div>

      <div className="flex space-x-4 border-b border-gray-200 dark:border-gray-700">
        <button 
          onClick={() => setFilterStatus('Active')}
          className={`pb-4 px-2 font-medium text-sm transition-colors relative ${filterStatus === 'Active' ? 'text-red-600' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
        >
          Active Incidents
          {filterStatus === 'Active' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-red-600 rounded-t-full"></div>}
        </button>
        <button 
          onClick={() => setFilterStatus('Resolved')}
          className={`pb-4 px-2 font-medium text-sm transition-colors relative ${filterStatus === 'Resolved' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
        >
          Resolved & Post-Mortems
          {filterStatus === 'Resolved' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full"></div>}
        </button>
      </div>

      <div className="space-y-4">
        {filteredIncidents.map(incident => (
          <div key={incident._id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row overflow-hidden group hover:shadow-md transition-shadow">
            <div className={`w-2 md:w-3 shrink-0 ${
              incident.severity === 'SEV-1' ? 'bg-red-600' : 
              incident.severity === 'SEV-2' ? 'bg-orange-500' : 
              'bg-yellow-400'
            }`}></div>
            
            <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center space-x-3">
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-md ${
                    incident.severity === 'SEV-1' ? 'bg-red-100 text-red-700' : 
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {incident.severity}
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">
                    {incident.title}
                  </h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  incident.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                  incident.status === 'Investigating' ? 'bg-blue-100 text-blue-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {incident.status}
                </span>
              </div>
              
              <p className="text-gray-600 dark:text-gray-300 mb-6">{incident.description}</p>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center"><Clock className="w-4 h-4 mr-1" /> Opened {formatDateTime(incident.startedAt)}</span>
                {incident.resolvedAt && <span className="flex items-center"><Clock className="w-4 h-4 mr-1 text-green-500" /> Resolved {formatDateTime(incident.resolvedAt)}</span>}
                <span className="flex items-center"><MessageSquare className="w-4 h-4 mr-1" /> {incident.timeline?.length || 0} Updates</span>
              </div>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-900/50 p-6 md:w-48 flex items-center justify-center border-t md:border-t-0 md:border-l border-gray-100 dark:border-gray-700">
              <Link 
                to={`/admin/monitoring/incidents/${incident._id}`}
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                <span>View Room</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
        
        {filteredIncidents.length === 0 && (
          <div className="bg-white dark:bg-gray-800 p-12 text-center rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <ShieldAlert className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No Incidents Found</h3>
            <p className="text-gray-500 mt-2">There are no {filterStatus.toLowerCase()} incidents matching this criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default IncidentCenter;
