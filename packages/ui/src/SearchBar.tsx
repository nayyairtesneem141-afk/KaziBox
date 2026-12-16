import React from 'react';

export interface SearchBarProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  onVoiceClick?: () => void;
  showVoiceButton?: boolean;
  voiceButtonLabel?: string;
  containerClassName?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onVoiceClick,
  showVoiceButton = true,
  voiceButtonLabel = 'Voice search',
  containerClassName = '',
  className = '',
  ...props
}) => {
  return (
    <div
      className={`flex items-center gap-2.5 min-h-[56px] pl-4 pr-1.5 rounded-[18px] bg-[#f8f9f7] border border-[rgba(38,38,38,0.08)] focus-within:border-[#075065] focus-within:ring-2 focus-within:ring-[#075065]/15 transition-all ${containerClassName}`}
    >
      <svg
        className="w-6 h-6 text-[#6b6b6b] shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
      <input
        type="search"
        className={`flex-1 min-w-0 bg-transparent text-[15px] leading-[22px] font-medium text-[#262626] placeholder-[#6b6b6b] focus:outline-none ${className}`}
        {...props}
      />
      {showVoiceButton && (
        <button
          type="button"
          onClick={onVoiceClick}
          aria-label={voiceButtonLabel}
          className="w-[44px] h-[44px] rounded-full bg-[#b7e94b] hover:bg-[#a5da36] text-[#075065] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 1a3 3 0 00-3 3v7a3 3 0 006 0V4a3 3 0 00-3-3zm0 14a6 6 0 006-6m-6 6a6 6 0 01-6-6m6 6v4m-3 0h6"
            />
          </svg>
        </button>
      )}
    </div>
  );
};
