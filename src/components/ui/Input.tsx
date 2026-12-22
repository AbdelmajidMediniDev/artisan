import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export function Input({ label, error, icon, className = '', id, ...props }: InputProps) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold text-[#4E382E]">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-3.5 text-[#8B7366] pointer-events-none flex items-center">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          {...props}
          className={`w-full bg-[#FFFDF9] border border-[#E6D8C8] rounded-xl py-2.5 text-sm text-[#2B1810] placeholder:text-[#9A8579] focus:outline-none focus:border-[#9A3F23] focus:ring-2 focus:ring-[#9A3F23]/20 transition-colors ${
            icon ? 'pl-10 pr-4' : 'px-4'
          } ${error ? 'border-red-600' : ''} ${className}`}
        />
      </div>
      {error && <span className="text-xs text-red-700">{error}</span>}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export function Select({ label, error, className = '', id, children, ...props }: SelectProps) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={selectId} className="text-xs font-semibold text-[#4E382E]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        {...props}
        className={`w-full bg-[#FFFDF9] border border-[#E6D8C8] rounded-xl px-4 py-2.5 text-sm text-[#2B1810] focus:outline-none focus:border-[#9A3F23] focus:ring-2 focus:ring-[#9A3F23]/20 transition-colors ${
          error ? 'border-red-600' : ''
        } ${className}`}
      >
        {children}
      </select>
      {error && <span className="text-xs text-red-700">{error}</span>}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className = '', id, ...props }: TextareaProps) {
  const areaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={areaId} className="text-xs font-semibold text-[#4E382E]">
          {label}
        </label>
      )}
      <textarea
        id={areaId}
        {...props}
        className={`w-full bg-[#FFFDF9] border border-[#E6D8C8] rounded-xl px-4 py-2.5 text-sm text-[#2B1810] placeholder:text-[#9A8579] focus:outline-none focus:border-[#9A3F23] focus:ring-2 focus:ring-[#9A3F23]/20 transition-colors ${
          error ? 'border-red-600' : ''
        } ${className}`}
      />
      {error && <span className="text-xs text-red-700">{error}</span>}
    </div>
  );
}
