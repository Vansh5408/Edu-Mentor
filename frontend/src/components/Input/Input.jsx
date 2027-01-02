import React, { useId } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const Input = React.forwardRef(({ label, error, className, id, ...props }, ref) => {
  const generatedId = useId();
  const inputId = id || props.name || generatedId;
  return (
    <div className="w-full flex flex-col gap-1">
      {label && <label htmlFor={inputId} className="text-sm font-medium text-gray-700">{label}</label>}
      <input
        id={inputId}
        ref={ref}
        className={twMerge(
          clsx(
            "px-4 py-2 border rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors",
            error ? "border-red-500" : "border-gray-300",
            className
          )
        )}
        {...props}
      />
      {error && <span className="text-xs text-red-500">{error.message}</span>}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
