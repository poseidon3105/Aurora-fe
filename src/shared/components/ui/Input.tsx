import React from 'react';
import { cn } from '../../../lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className, ...props }) => {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-[#434654]">
          {label}
        </label>
      )}
      <input
        className={cn(
          'w-full text-xs sm:text-sm bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e] placeholder-[#737685] focus:bg-white focus:border-[#0052cc] focus:outline-none transition-all',
          error && 'border-red-500 focus:border-red-600',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
    </div>
  );
};
