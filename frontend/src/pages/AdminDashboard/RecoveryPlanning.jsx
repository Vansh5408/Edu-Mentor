import React, { useState } from 'react';
import { useDisasterRecovery } from '../../context/DisasterRecoveryContext';
import { Play, Activity, Clock, FileText, CheckCircle2, Database } from 'lucide-react';

const RecoveryPlanning = () => {
  const { plans, runRecoveryTest } = useDisasterRecovery();
  const [testingPlanId, setTestingPlanId] = useState(null);
  const safePlans = Array.isArray(plans) ? plans : [];

  const handleTest = async (planId) => {
    setTestingPlanId(planId);
    try {
      await runRecoveryTest(planId);
      alert('Recovery test initiated. Simulating failover and RTO metrics.');
    } catch (error) {
      alert(error?.response?.data?.message || error?.message || 'Failed to initiate recovery test.');
    } finally {
      setTestingPlanId(null);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <FileText className="w-8 h-8 mr-3 text-purple-600" />
            Disaster Recovery Plans
          </h1>
          <p className="text-gray-500 mt-2">Manage runbooks, RTO/RPO targets, and execute simulated continuity tests.</p>
        </div>
        <button
          type="button"
          disabled
          title="Creating recovery plans is not yet available"
          className="px-5 py-2.5 bg-purple-600/50 text-white rounded-xl font-medium cursor-not-allowed"
        >
          Create New Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {safePlans.map((plan, idx) => {
          const isTestingThis = testingPlanId === plan._id;
          return (
            <div key={plan._id || idx} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col group">
              <div className="p-6 flex-1">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{plan.name}</h3>
                <p className="text-sm text-gray-500 mb-6">{plan.description}</p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 flex items-center"><Clock className="w-4 h-4 mr-2" /> Target RTO</span>
                    <span className="font-medium text-gray-900 dark:text-white">{plan.targetRTO_Minutes ?? '—'} mins</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 flex items-center"><Database className="w-4 h-4 mr-2" /> Target RPO</span>
                    <span className="font-medium text-gray-900 dark:text-white">{plan.targetRPO_Minutes ?? '—'} mins</span>
                  </div>
                </div>

                {plan.lastTestedAt ? (
                  <div className={`flex items-center text-sm p-3 rounded-lg ${
                    plan.lastTestStatus === 'Pass' ? 'bg-green-50 text-green-700' : 
                    plan.lastTestStatus === 'Fail' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'
                  }`}>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Last tested: {Number.isNaN(new Date(plan.lastTestedAt).getTime()) ? '—' : new Date(plan.lastTestedAt).toLocaleDateString()}
                  </div>
                ) : (
                  <div className="flex items-center text-sm p-3 rounded-lg bg-gray-50 text-gray-600">
                    <Activity className="w-4 h-4 mr-2 text-gray-400" />
                    Not tested recently
                  </div>
                )}
              </div>
              
              <div className="border-t border-gray-100 dark:border-gray-700 p-4 flex justify-between bg-gray-50/50 dark:bg-gray-800/50 rounded-b-2xl">
                <button
                  type="button"
                  disabled
                  title="Runbook viewer is not yet available"
                  className="text-sm font-medium text-gray-400 cursor-not-allowed"
                >
                  View Runbook
                </button>
                <button 
                  type="button"
                  onClick={() => handleTest(plan._id)}
                  disabled={isTestingThis}
                  className="flex items-center space-x-1 text-sm font-medium text-purple-600 hover:text-purple-700 disabled:opacity-50"
                >
                  <Play className="w-4 h-4" />
                  <span>{isTestingThis ? 'Testing...' : 'Run Simulation Test'}</span>
                </button>
              </div>
            </div>
          );
        })}
        {safePlans.length === 0 && (
          <div className="col-span-full bg-white dark:bg-gray-800 p-12 text-center rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No DR Plans Found</h3>
            <p className="text-gray-500 mt-2">Create a Disaster Recovery Plan to define continuity procedures.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecoveryPlanning;
