import React from 'react';

export interface AvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  src,
  size = 'md',
  className = '',
}) => {
  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm font-semibold',
    lg: 'w-14 h-14 text-lg font-bold',
    xl: 'w-20 h-20 text-2xl font-bold',
  };

  const getInitials = (n: string) => {
    if (!n) return '?';
    const parts = n.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`rounded-full object-cover border-2 border-white shadow-sm shrink-0 ${sizeMap[size]} ${className}`}
      />
    );
  }

  // Consistent background colors based on initials
  return (
    <div
      className={`rounded-full bg-[#e6f4f5] text-[#075065] border border-[#075065]/15 flex items-center justify-center select-none shrink-0 ${sizeMap[size]} ${className}`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
};
