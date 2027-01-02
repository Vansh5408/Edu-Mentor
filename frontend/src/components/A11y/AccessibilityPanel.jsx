import React from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { FiMonitor, FiEye, FiType } from 'react-icons/fi';

const AccessibilityPanel = () => {
  const { 
    highContrast, setHighContrast, 
    fontSize, setFontSize, 
    reducedMotion, setReducedMotion 
  } = useAccessibility();

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 w-full max-w-sm">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 border-b border-gray-100 dark:border-gray-700 pb-2">
        Accessibility Settings
      </h3>

      <div className="space-y-6">
        {}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
            <FiEye className="text-xl" />
            <div>
              <p className="font-medium">High Contrast</p>
              <p className="text-xs text-gray-500">Increase visual distinction</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={highContrast} onChange={() => setHighContrast(!highContrast)} />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
          </label>
        </div>

        {}
        <div>
          <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300 mb-3">
            <FiType className="text-xl" />
            <p className="font-medium">Text Size</p>
          </div>
          <div className="flex gap-2">
            {['small', 'medium', 'large', 'xlarge'].map(size => (
              <button
                key={size}
                onClick={() => setFontSize(size)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg border ${fontSize === size ? 'bg-blue-600 text-white border-blue-600' : 'bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
              >
                {size === 'small' ? 'A-' : size === 'medium' ? 'A' : size === 'large' ? 'A+' : 'A++'}
              </button>
            ))}
          </div>
        </div>

        {}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
            <FiMonitor className="text-xl" />
            <div>
              <p className="font-medium">Reduced Motion</p>
              <p className="text-xs text-gray-500">Minimize animations</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={reducedMotion} onChange={() => setReducedMotion(!reducedMotion)} />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>
    </div>
  );
};

export default AccessibilityPanel;
