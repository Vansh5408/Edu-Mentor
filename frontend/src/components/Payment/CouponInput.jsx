import React, { useState } from 'react';
import { FiTag, FiCheck } from 'react-icons/fi';

const CouponInput = ({ onApply, disabled }) => {
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState(false);

  const handleApply = async () => {
    const trimmed = code.trim();
    if (!trimmed) return;
    try {
      const result = await onApply?.(trimmed);
      if (result !== false) {
        setApplied(true);
      }
    } catch {
      setApplied(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm mb-6">
      <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <FiTag className="text-blue-500" /> Have a Coupon?
      </h3>
      <div className="flex gap-2">
        <input 
          type="text" 
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setApplied(false);
          }}
          disabled={disabled || applied}
          placeholder="Enter code" 
          className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 uppercase disabled:opacity-50"
        />
        <button 
          onClick={handleApply}
          disabled={disabled || applied || !code.trim()}
          className="bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-1"
        >
          {applied ? <><FiCheck /> Applied</> : 'Apply'}
        </button>
      </div>
    </div>
  );
};

export default CouponInput;
