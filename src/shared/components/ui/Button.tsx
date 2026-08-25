import React from 'react';
import { cn } from '../../../lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  ...props
}) => {
  const base = 'inline-flex items-center justify-center font-bold rounded-xl transition-all cursor-pointer select-none active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-[#003d9b] hover:bg-[#0052cc] text-white shadow-xs',
    secondary: 'bg-[#e9edff] hover:bg-[#d4e0f8] text-[#003d9b]',
    outline: 'border border-[#c3c6d6] hover:border-[#0052cc] hover:bg-[#f1f3ff] text-[#051a3e]',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-xs',
    ghost: 'text-[#535f73] hover:text-[#003d9b] hover:bg-[#f1f3ff]',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-xs sm:text-sm px-4 py-2 gap-2',
    lg: 'text-sm sm:text-base px-5 py-2.5 gap-2.5',
  };

  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : null}
      {children}
    </button>
  );
};
