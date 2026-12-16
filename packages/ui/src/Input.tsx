import React, { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, helperText, error, leftIcon, rightIcon, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-2">
        {label && (
          <label htmlFor={inputId} className="text-[15px] leading-[22px] font-medium text-[#262626]">
            {label}
            {props.required && <span className="text-[#b42318] ml-1">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-4 pointer-events-none text-[#6b6b6b]">
              {leftIcon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`w-full min-h-[56px] px-4 py-3 rounded-[18px] border bg-[#f0f0ed] text-[17px] leading-[26px] text-[#262626] placeholder-[#6b6b6b] transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#075065]/20 focus:border-[#075065] disabled:bg-[#ededea] disabled:text-[#6b6b6b] disabled:cursor-not-allowed ${
              leftIcon ? 'pl-11' : ''
            } ${rightIcon ? 'pr-11' : ''} ${
              error ? 'border-[#b42318] focus:ring-[#b42318]/20 focus:border-[#b42318]' : 'border-transparent hover:border-[rgba(38,38,38,0.12)]'
            } ${className}`}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-4 pointer-events-none text-[#6b6b6b]">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="text-sm font-medium text-[#b42318]">{error}</p>}
        {!error && helperText && <p className="text-xs text-[#6b6b6b]">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
