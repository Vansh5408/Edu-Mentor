import React, { useState } from 'react';

const NodeConfigPanel = ({ node, onClose, onUpdate }) => {
  const [config, setConfig] = useState(node.data?.config || {});

  const handleChange = (e) => {
    setConfig({ ...config, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    onUpdate(config);
  };

  return (
    <div className="w-80 bg-white border-l shadow-xl h-full p-4 overflow-y-auto">
      <div className="flex justify-between items-center mb-4 border-b pb-2">
        <h3 className="font-semibold text-lg">{node.data?.label || 'Configure Node'}</h3>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
      </div>

      <div className="space-y-4">
        {node.data?.nodeType === 'email' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700">To Email</label>
              <input type="text" name="to" value={config.to || ''} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Subject</label>
              <input type="text" name="subject" value={config.subject || ''} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
            </div>
          </>
        )}

        {node.data?.nodeType === 'approval' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700">Approval Title</label>
              <input type="text" name="title" value={config.title || ''} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Approval Type</label>
              <select name="approvalType" value={config.approvalType || 'ANY'} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border">
                <option value="ANY">Any single approver</option>
                <option value="ALL">All approvers</option>
              </select>
            </div>
          </>
        )}

        {node.data?.nodeType === 'condition' && (
          <div className="text-sm text-gray-500">
            Use the Rule Builder for complex logic.
          </div>
        )}

        <button onClick={handleSave} className="w-full bg-indigo-600 text-white py-2 rounded shadow hover:bg-indigo-700 transition">Save Config</button>
      </div>
    </div>
  );
};

export default NodeConfigPanel;
