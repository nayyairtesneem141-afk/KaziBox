import React, { useEffect } from 'react';

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  surface?: 'stone' | 'white';
  children: React.ReactNode;
  className?: string;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  onClose,
  title,
  surface = 'white',
  children,
  className = '',
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const surfaceClass = surface === 'stone' ? 'bg-[#f5f5f3]' : 'bg-white';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <div
        className="fixed inset-0 bg-[#262626]/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Sheet'}
        className={`relative z-10 w-full sm:max-w-lg max-h-[90vh] overflow-y-auto ${surfaceClass} rounded-t-[32px] sm:rounded-[32px] shadow-[0_8px_24px_0_rgba(38,38,38,0.16)] px-5 pt-2.5 pb-6 ${className}`}
      >
        <div className="flex justify-center pb-3">
          <span className="w-10 h-[5px] rounded-full bg-[#d9d9d6]" aria-hidden="true" />
        </div>
        <div className="flex items-center justify-between mb-4 min-h-[44px]">
          <h2 className="text-[21px] leading-[28px] font-extrabold text-[#262626]">{title || ''}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-[44px] h-[44px] rounded-full bg-[#f5f5f3] hover:bg-[#ededea] text-[#262626] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
