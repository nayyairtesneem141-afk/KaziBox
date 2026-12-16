import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | 'yellow'
    | 'free'
    | 'purple'
    | 'gray'
    | 'neutral'
    | 'green'
    | 'included'
    | 'red'
    | 'step-current'
    | 'step-next';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'yellow',
  size = 'md',
  className = '',
  ...props
}) => {
  const isStep = variant === 'step-current' || variant === 'step-next';

  const sizeMap = {
    sm: isStep ? 'w-8 h-8 text-[19px] leading-[24px] font-extrabold justify-center' : 'text-[13px] leading-[18px] px-2.5 py-[5px] font-bold',
    md: isStep ? 'w-8 h-8 text-[19px] leading-[24px] font-extrabold justify-center' : 'text-[13px] leading-[18px] px-3 py-[5px] font-bold',
  };

  // Rule: Yellow #ffc600 and Lime #b7e94b pair strictly with dark teal #075065 or ink #262626
  const variantMap: Record<NonNullable<BadgeProps['variant']>, string> = {
    yellow: 'bg-[#ffc600] text-[#075065]',
    free: 'bg-[#ffc600] text-[#075065]',
    purple: 'bg-[#ede8fa] text-[#5a3eae]',
    gray: 'bg-[#ededea] text-[#262626]',
    neutral: 'bg-[#ededea] text-[#262626]',
    green: 'bg-[#e8f5e6] text-[#075065]',
    included: 'bg-[#e8f5e6] text-[#075065]',
    red: 'bg-[#fbe6ee] text-[#b42318]',
    'step-current': 'bg-[#b7e94b] text-[#075065]',
    'step-next': 'bg-[#e8f5e6] text-[#075065]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full leading-none select-none ${sizeMap[size]} ${variantMap[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
