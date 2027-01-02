import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { FiGlobe } from 'react-icons/fi';

const LanguageSwitcher = () => {
  const { currentLanguage, availableLanguages, changeLanguage, loading } = useLanguage();

  if (loading) return <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 animate-pulse rounded"></div>;

  return (
    <div className="flex items-center gap-2">
      <FiGlobe className="text-gray-500 dark:text-gray-400" />
      <select 
        value={currentLanguage} 
        onChange={(e) => changeLanguage(e.target.value)}
        className="bg-transparent border-none text-sm font-medium text-gray-700 dark:text-gray-200 focus:ring-0 cursor-pointer"
        aria-label="Select Language"
      >
        {(Array.isArray(availableLanguages) ? availableLanguages : []).map(lang => (
          <option key={lang.code} value={lang.code} className="bg-white dark:bg-gray-800">
            {lang.nativeName} ({lang.name})
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSwitcher;
