import React from 'react';

export interface ListRowProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  icon?: React.ReactNode;
  tileClassName?: string;
  trailing?: React.ReactNode;
  onClick?: () => void;
}

const ArrowIcon = () => (
  <svg className="w-5 h-5 text-[#262626] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14m-6-6l6 6-6 6" />
  </svg>
);

export const ListRow: React.FC<ListRowProps> = ({
  title,
  subtitle,
  badge,
  icon,
  tileClassName = 'bg-[#e8f5e6] text-[#075065]',
  trailing,
  onClick,
  className = '',
  ...props
}) => {
  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`flex items-center gap-[14px] min-h-[82px] p-4 rounded-[24px] bg-white border border-[rgba(38,38,38,0.08)] ${
        onClick ? 'cursor-pointer hover:bg-[#faf8f7] transition-colors' : ''
      } ${className}`}
      {...props}
    >
      {icon && (
        <div className={`w-[48px] h-[48px] rounded-[18px] flex items-center justify-center shrink-0 ${tileClassName}`}>
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[17px] leading-[26px] font-bold text-[#262626] truncate">{title}</span>
          {badge}
        </div>
        {subtitle && (
          <p className="text-[15px] leading-[22px] font-medium text-[#6b6b6b] truncate">{subtitle}</p>
        )}
      </div>
      {trailing !== undefined ? trailing : onClick ? <ArrowIcon /> : null}
    </div>
  );
};

export type AppRowProps = ListRowProps;
export const AppRow: React.FC<AppRowProps> = (props) => <ListRow {...props} className={`min-h-[84px] ${props.className || ''}`} />;

export interface CheckmarkRowProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
}

export const CheckmarkRow: React.FC<CheckmarkRowProps> = ({ label, className = '', ...props }) => {
  return (
    <div
      className={`flex items-center gap-[14px] min-h-[64px] px-4 py-3.5 rounded-[24px] bg-white border border-[rgba(38,38,38,0.08)] ${className}`}
      {...props}
    >
      <div className="w-[30px] h-[30px] rounded-full bg-[#e8f5e6] text-[#075065] flex items-center justify-center shrink-0">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <span className="text-[17px] leading-[26px] font-normal text-[#262626]">{label}</span>
    </div>
  );
};

export interface ChoiceRowProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'title'> {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  tileClassName?: string;
  selected?: boolean;
}

export const ChoiceRow: React.FC<ChoiceRowProps> = ({
  title,
  subtitle,
  icon,
  tileClassName = 'bg-[#e8f5e6] text-[#075065]',
  selected = false,
  className = '',
  ...props
}) => {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`w-full text-left flex items-center gap-[14px] min-h-[80px] p-4 rounded-[24px] bg-white border transition-colors cursor-pointer ${
        selected ? 'border-[#075065]' : 'border-[rgba(38,38,38,0.08)] hover:bg-[#faf8f7]'
      } ${className}`}
      {...props}
    >
      {icon && (
        <div className={`w-[48px] h-[48px] rounded-[18px] flex items-center justify-center shrink-0 ${tileClassName}`}>
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="text-[17px] leading-[24px] font-bold text-[#262626] truncate">{title}</div>
        {subtitle && (
          <div className="text-[15px] leading-[22px] font-medium text-[#6b6b6b] truncate">{subtitle}</div>
        )}
      </div>
      <div
        className={`w-[28px] h-[28px] rounded-full flex items-center justify-center shrink-0 transition-colors ${
          selected ? 'bg-[#075065] text-white' : 'border-2 border-[#d9d9d6] bg-white'
        }`}
      >
        {selected && (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
    </button>
  );
};
