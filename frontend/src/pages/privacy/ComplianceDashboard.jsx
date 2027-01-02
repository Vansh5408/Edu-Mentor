import React, { useEffect } from 'react';
import { usePrivacy } from '../../context/PrivacyContext';

const ComplianceDashboard = () => {
  const { complianceMetrics, fetchComplianceMetrics } = usePrivacy();

  useEffect(() => {
    fetchComplianceMetrics();
  }, [fetchComplianceMetrics]);

  if (!complianceMetrics) return <div className="p-8 text-center text-gray-500">Loading Dashboard...</div>;

  const score = Number(complianceMetrics.complianceScore);
  const frameworks = [
    { name: 'GDPR', key: 'gdpr', color: 'bg-green-500' },
    { name: 'FERPA', key: 'ferpa', color: 'bg-yellow-500' },
    { name: 'COPPA', key: 'coppa', color: 'bg-blue-500' },
  ];
  const readiness = complianceMetrics.frameworkReadiness || {};

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Compliance & Risk Dashboard</h1>
        <p className="text-gray-500 mt-2">Monitor organizational compliance against GDPR, FERPA, and custom rules.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center">
          <div className="text-sm text-gray-500 font-medium mb-2 uppercase tracking-wide">Overall Compliance Score</div>
          <div className={`text-6xl font-bold ${Number.isFinite(score) ? (score >= 90 ? 'text-green-600' : score >= 75 ? 'text-yellow-600' : 'text-red-600') : 'text-gray-400'}`}>
            {Number.isFinite(score) ? `${score}%` : '—'}
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col justify-center">
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <span className="text-gray-600 font-medium">Active Policies</span>
            <span className="text-xl font-bold text-indigo-600">{complianceMetrics.activeRulesCount ?? '—'}</span>
          </div>
          <div className="flex justify-between items-center mb-4 border-b pb-2">
            <span className="text-gray-600 font-medium">Pending Privacy Requests</span>
            <span className="text-xl font-bold text-yellow-600">{complianceMetrics.pendingRequests ?? '—'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">Recent Violations</span>
            <span className="text-xl font-bold text-red-600">{complianceMetrics.recentViolations ?? '—'}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <h3 className="font-semibold text-lg mb-4">Framework Readiness</h3>
           <div className="space-y-4">
             {frameworks.map((fw) => {
               const val = readiness[fw.key];
               const num = Number(val);
               const hasValue = val != null && Number.isFinite(num);
               const clamped = hasValue ? Math.max(0, Math.min(100, num)) : 0;
               return (
                 <div key={fw.key}>
                   <div className="flex justify-between text-sm mb-1">
                     <span className="font-medium text-gray-700">{fw.name}</span>
                     <span className="text-gray-500">{hasValue ? `${clamped}%` : '—'}</span>
                   </div>
                   <div className="w-full bg-gray-200 rounded-full h-2">
                     {hasValue && <div className={`${fw.color} h-2 rounded-full`} style={{ width: `${clamped}%` }}></div>}
                   </div>
                 </div>
               );
             })}
           </div>
        </div>
      </div>
    </div>
  );
};

export default ComplianceDashboard;
