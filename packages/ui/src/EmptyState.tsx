import React from 'react';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 bg-white rounded-[28px] border border-[rgba(38,38,38,0.08)] shadow-[0_6px_24px_0_rgba(8,46,38,0.06)] ${className}`}
    >
      {icon ? (
        <div className="mb-4 flex items-center justify-center">{icon}</div>
      ) : (
        <div className="w-16 h-16 rounded-[18px] bg-[#e8f5e6] text-[#075065] flex items-center justify-center mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
        </div>
      )}
      <h3 className="text-[20px] leading-[23px] font-extrabold text-[#262626] mb-2">{title}</h3>
      <p className="text-[15px] leading-[22px] text-[#6b6b6b] max-w-md mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" size="md" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
