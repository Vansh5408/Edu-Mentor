import React, { useState } from 'react';
import { ShieldAlert, Download, Trash2, CheckCircle } from 'lucide-react';
import Button from '../../components/Button/Button';
import { useSecurity } from '../../context/SecurityContext';

const PrivacyCenter = () => {
  const { requestDataExport, requestAccountDeletion } = useSecurity();
  const [exportStatus, setExportStatus] = useState(null);
  const [deleteStatus, setDeleteStatus] = useState(null);

  const handleExport = async () => {
    const res = await requestDataExport();
    setExportStatus(res);
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure? This action cannot be undone. An administrator will review your request.")) {
      const res = await requestAccountDeletion();
      setDeleteStatus(res);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Privacy Center</h1>
        <p className="text-gray-500 dark:text-gray-400">Manage your personal data, privacy settings, and compliance requests.</p>
      </div>

      <div className="p-6 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg">
            <Download size={24} />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-lg">Export Your Data</h3>
        </div>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Request a copy of your personal data, including your profile, learning history, quiz results, and payments. The data will be exported in JSON format.
        </p>
        
        {exportStatus?.success ? (
          <div className="flex items-center gap-2 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
            <CheckCircle size={20} /> Request received. You will be notified when it's ready.
          </div>
        ) : (
          <Button onClick={handleExport}>Request Data Export</Button>
        )}
        {exportStatus && !exportStatus.success && <p className="text-red-500 mt-2">{exportStatus.message}</p>}
      </div>

      <div className="p-6 border border-red-200 dark:border-red-900/30 rounded-xl bg-red-50 dark:bg-red-900/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-100 dark:bg-red-900/50 text-red-600 rounded-lg">
            <Trash2 size={24} />
          </div>
          <h3 className="font-semibold text-red-900 dark:text-red-100 text-lg">Delete Account</h3>
        </div>
        <p className="text-red-700 dark:text-red-300 mb-6 text-sm">
          Warning: Requesting account deletion will permanently remove your profile, courses, and history. This action requires administrator approval.
        </p>
        
        {deleteStatus?.success ? (
          <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-medium">
            <CheckCircle size={20} /> Deletion request submitted for review.
          </div>
        ) : (
          <Button variant="danger" onClick={handleDelete}>Request Account Deletion</Button>
        )}
      </div>
    </div>
  );
};

export default PrivacyCenter;
