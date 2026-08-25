import React, { useState } from 'react';
import { FiCheck, FiX, FiSave } from 'react-icons/fi';

const TranslationManagement = () => {
  const [translations, setTranslations] = useState([
    { id: 1, key: 'COMMON.WELCOME', en: 'Welcome back', hi: 'वापसी पर स्वागत है', status: 'Approved' },
    { id: 2, key: 'COURSE.ENROLL', en: 'Enroll Now', hi: 'अभी नामांकन करें', status: 'Draft' },
  ]);

  const handleApprove = (id) => {
    setTranslations(translations.map(t => t.id === id ? { ...t, status: 'Approved' } : t));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Translation Management</h1>
          <p className="text-gray-500">Review and approve localized content.</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium">
          <FiSave /> Save All
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
            <tr>
              <th className="p-4 font-semibold text-gray-700 dark:text-gray-300">Key</th>
              <th className="p-4 font-semibold text-gray-700 dark:text-gray-300">English (Base)</th>
              <th className="p-4 font-semibold text-gray-700 dark:text-gray-300">Hindi</th>
              <th className="p-4 font-semibold text-gray-700 dark:text-gray-300">Status</th>
              <th className="p-4 font-semibold text-gray-700 dark:text-gray-300 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {translations.map(t => (
              <tr key={t.id}>
                <td className="p-4 text-gray-500 font-mono text-xs">{t.key}</td>
                <td className="p-4 font-medium">{t.en}</td>
                <td className="p-4">
                  <input 
                    type="text" 
                    defaultValue={t.hi}
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded px-3 py-1.5 focus:ring-1 focus:ring-blue-500"
                  />
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${t.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {t.status}
                  </span>
                </td>
                <td className="p-4 text-right flex justify-end gap-2">
                  {t.status !== 'Approved' && (
                    <button onClick={() => handleApprove(t.id)} className="p-1.5 text-green-600 bg-green-50 rounded hover:bg-green-100">
                      <FiCheck />
                    </button>
                  )}
                  <button className="p-1.5 text-red-600 bg-red-50 rounded hover:bg-red-100">
                    <FiX />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TranslationManagement;
