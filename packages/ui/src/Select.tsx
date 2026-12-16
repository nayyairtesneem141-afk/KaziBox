import React, { forwardRef } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, helperText, error, options, className = '', id, ...props }, ref) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-2">
        {label && (
          <label htmlFor={selectId} className="text-[15px] leading-[22px] font-medium text-[#262626]">
            {label}
            {props.required && <span className="text-[#b42318] ml-1">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          <select
            id={selectId}
            ref={ref}
            className={`w-full min-h-[56px] px-4 py-3 rounded-[18px] border bg-[#f0f0ed] text-[17px] leading-[26px] text-[#262626] transition-all duration-150 appearance-none focus:outline-none focus:ring-2 focus:ring-[#075065]/20 focus:border-[#075065] disabled:bg-[#ededea] disabled:text-[#6b6b6b] disabled:cursor-not-allowed pr-10 cursor-pointer ${
              error ? 'border-[#b42318] focus:ring-[#b42318]/20 focus:border-[#b42318]' : 'border-transparent hover:border-[rgba(38,38,38,0.12)]'
            } ${className}`}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="absolute right-4 pointer-events-none text-[#6b6b6b]">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        {error && <p className="text-sm font-medium text-[#b42318]">{error}</p>}
        {!error && helperText && <p className="text-xs text-[#6b6b6b]">{helperText}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
