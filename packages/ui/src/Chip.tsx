import React from 'react';

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  onCard?: boolean;
  leftIcon?: React.ReactNode;
}

export const Chip: React.FC<ChipProps> = ({
  children,
  active = false,
  onCard = false,
  leftIcon,
  className = '',
  ...props
}) => {
  const surfaceClass = active
    ? 'bg-[#075065] text-white font-bold'
    : onCard
    ? 'bg-[#f5f5f3] text-[#262626] font-medium hover:bg-[#ededea]'
    : 'bg-white text-[#262626] font-medium hover:bg-[#f5f5f3] border border-[rgba(38,38,38,0.08)]';

  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 h-[40px] px-4 rounded-full text-[15px] leading-[22px] transition-colors cursor-pointer select-none whitespace-nowrap ${surfaceClass} ${className}`}
      {...props}
    >
      {leftIcon && <span className="shrink-0">{leftIcon}</span>}
      <span>{children}</span>
    </button>
  );
};

export interface CategoryTileProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: React.ReactNode;
  selected?: boolean;
  badgeBgClass?: string;
}

export const CategoryTile: React.FC<CategoryTileProps> = ({
  label,
  icon,
  selected = false,
  badgeBgClass = 'bg-[#ffebd6]',
  className = '',
  ...props
}) => {
  return (
    <button
      type="button"
      className={`w-[80px] h-[84px] px-0.5 py-2 rounded-[18px] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer select-none shrink-0 ${
        selected
          ? 'bg-[#075065] text-white shadow-sm'
          : 'bg-white text-[#262626] border border-[rgba(38,38,38,0.08)] hover:bg-[#f5f5f3]'
      } ${className}`}
      {...props}
    >
      <span
        className={`w-[36px] h-[36px] rounded-[12px] flex items-center justify-center shrink-0 ${
          selected ? 'bg-[#b7e94b] text-[#075065]' : badgeBgClass
        }`}
      >
        {icon}
      </span>
      <span className="text-[10px] leading-[14px] font-extrabold text-center line-clamp-2 px-1">
        {label}
      </span>
    </button>
  );
};
