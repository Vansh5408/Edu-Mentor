import React, { useEffect } from 'react';
import { useAIOps } from '../../context/AIOpsContext';

const ModelRegistry = () => {
  const { services, fetchServices } = useAIOps();
  const safeServices = Array.isArray(services) ? services : [];

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Service Registry</h1>
          <p className="text-gray-500 mt-2">Manage the underlying models powering EduMentor's features.</p>
        </div>
        <button
          type="button"
          disabled
          title="Service registration form is not yet available"
          className="bg-indigo-600/50 text-white px-4 py-2 rounded shadow cursor-not-allowed"
        >
          Register Service
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {safeServices.map((service, idx) => (
          <div key={service._id || idx} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{service.serviceName || 'Unnamed Service'}</h3>
                <p className="text-sm text-gray-500">v{service.version || '—'}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${service.status === 'Operational' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {service.status || 'Unknown'}
              </span>
            </div>
            
            <div className="space-y-3">
              <div>
                <span className="text-xs text-gray-500 uppercase">Primary Model</span>
                <div className="font-medium text-gray-800">{service.primaryModelId?.name || 'N/A'} {service.primaryModelId?.provider ? `(${service.primaryModelId.provider})` : ''}</div>
              </div>
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded">
                <div>
                  <span className="text-xs text-gray-500">Temperature</span>
                  <div className="font-medium">{service.defaultParameters?.temperature ?? '—'}</div>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Max Tokens</span>
                  <div className="font-medium">{service.defaultParameters?.maxTokens ?? '—'}</div>
                </div>
              </div>
            </div>
          </div>
        ))}
        {safeServices.length === 0 && (
          <div className="col-span-full p-12 text-center text-gray-500 border border-dashed border-gray-300 rounded-xl">
            No services registered yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default ModelRegistry;
