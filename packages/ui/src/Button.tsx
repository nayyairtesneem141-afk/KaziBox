import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | 'primary'
    | 'secondary'
    | 'outline'
    | 'tertiary'
    | 'ghost'
    | 'danger'
    | 'listen'
    | 'round-white'
    | 'round-stone'
    | 'link';
  size?: 'sm' | 'md' | 'lg' | 'compact' | 'full';
  fullWidth?: boolean;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const isRound = variant === 'round-white' || variant === 'round-stone';

  const baseClasses =
    'inline-flex items-center justify-center font-extrabold rounded-full transition-all duration-200 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#075065] focus:ring-offset-2 disabled:cursor-not-allowed disabled:active:scale-100 select-none cursor-pointer';

  const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: isRound ? 'w-[44px] h-[44px] p-0' : 'text-[14px] leading-[20px] px-4 py-2 min-h-[40px] gap-1.5',
    md: isRound ? 'w-[44px] h-[44px] p-0' : 'text-[17px] leading-[22px] px-5 py-2.5 min-h-[44px] gap-2',
    compact: isRound ? 'w-[44px] h-[44px] p-0' : 'text-[17px] leading-[22px] px-5 py-2.5 min-h-[44px] gap-2',
    lg: isRound ? 'w-[44px] h-[44px] p-0' : 'text-[17px] leading-[22px] px-6 py-3.5 min-h-[56px] gap-2.5',
    full: isRound ? 'w-[44px] h-[44px] p-0' : 'w-full text-[17px] leading-[22px] px-6 py-3.5 min-h-[56px] gap-2',
  };

  const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[#b7e94b] text-[#075065] hover:bg-[#a5da36] disabled:bg-[#ededea] disabled:text-[#6b6b6b] shadow-sm',
    secondary:
      'bg-[#faf8f7] text-[#075065] hover:bg-[#f0f0ed] disabled:bg-[#ededea] disabled:text-[#6b6b6b]',
    outline:
      'border-[1.5px] border-[#075065] bg-white text-[#075065] hover:bg-[#e6f4f5] disabled:border-[#ededea] disabled:text-[#6b6b6b]',
    tertiary:
      'border-[1.5px] border-[#075065] bg-white text-[#075065] hover:bg-[#e6f4f5] disabled:border-[#ededea] disabled:text-[#6b6b6b]',
    ghost:
      'text-[#075065] hover:bg-[#f0f5ef] disabled:text-[#6b6b6b]',
    danger:
      'bg-[#b42318] text-white hover:bg-[#911c13] focus:ring-[#b42318] disabled:bg-[#ededea] disabled:text-[#6b6b6b]',
    listen:
      'bg-[#075065] text-white hover:bg-[#053e4f] shadow-[0_8px_24px_0_rgba(8,46,38,0.16)] px-[18px] pr-[22px] min-h-[52px]',
    'round-white':
      'bg-white text-[#262626] hover:bg-[#f5f5f3] border border-[rgba(38,38,38,0.08)] shadow-sm',
    'round-stone':
      'bg-[#f5f5f3] text-[#262626] hover:bg-[#ededea]',
    link:
      'bg-transparent text-[#075065] font-bold px-0 py-[11px] min-h-[44px] hover:underline rounded-none',
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${widthClass} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <svg
          className="animate-spin -ml-1 mr-2 h-5 w-5 text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : leftIcon ? (
        <span className="shrink-0">{leftIcon}</span>
      ) : null}

      <span>{children}</span>

      {rightIcon && !isLoading && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
};
