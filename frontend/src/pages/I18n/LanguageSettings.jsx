import React from 'react';
import LanguageSwitcher from '../../components/I18n/LanguageSwitcher';
import AccessibilityPanel from '../../components/A11y/AccessibilityPanel';
import { useTranslation } from 'react-i18next';

const LanguageSettings = () => {
  const { t } = useTranslation();

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Preferences</h1>
        <p className="text-gray-500">Manage your language and accessibility settings.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Language Selection</h3>
        <p className="text-sm text-gray-500 mb-6">Choose the language you prefer for navigating the platform.</p>
        
        <div className="p-4 border border-blue-100 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800 rounded-lg max-w-sm">
          <LanguageSwitcher />
        </div>
        <p className="mt-4 text-xs text-gray-400">Note: Dynamic content like user courses will be auto-translated if a native translation is not provided.</p>
      </div>

      <div>
        <AccessibilityPanel />
      </div>
    </div>
  );
};

export default LanguageSettings;
