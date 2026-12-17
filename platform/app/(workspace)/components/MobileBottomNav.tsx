'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from '@/lib/useSession';
import { useTranslation } from '@/lib/i18n';

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { user } = useSession();
  const { language } = useTranslation();

  const isAuthenticated = Boolean(user);
  const role = user?.role || 'worker';
  const isWorker = isAuthenticated && role === 'worker';

  const navItems = [
    {
      label: language === 'fr' ? 'Accueil' : 'Home',
      href: isAuthenticated && !isWorker ? '/dashboard' : '/',
      isActive: pathname === '/' || pathname === '/dashboard',
      iconSrc:
        pathname === '/' || pathname === '/dashboard'
          ? '/assets/06-icones-interface/accueil-actif.svg'
          : '/assets/06-icones-interface/accueil.svg',
    },
    {
      label: language === 'fr' ? 'Applis' : 'Apps',
      href: isAuthenticated && !isWorker ? '/modules/my-modules' : '/modules/catalogue',
      isActive: pathname.startsWith('/modules'),
      iconSrc: pathname.startsWith('/modules')
        ? '/assets/06-icones-interface/applis.svg'
        : '/assets/06-icones-interface/applis-contour.svg',
    },
    {
      label: language === 'fr' ? 'Près de moi' : 'Near me',
      href: '/directory',
      isActive: pathname.startsWith('/directory'),
      iconSrc: pathname.startsWith('/directory')
        ? '/assets/06-icones-interface/lieu.svg'
        : '/assets/06-icones-interface/lieu-contour.svg',
    },
    {
      label: language === 'fr' ? 'Compte' : 'Account',
      href: isAuthenticated ? '/profile' : '/login',
      isActive:
        pathname.startsWith('/profile') ||
        pathname.startsWith('/settings') ||
        pathname.startsWith('/billing') ||
        pathname.startsWith('/team'),
      iconSrc: '/assets/06-icones-interface/compte.svg',
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 px-4 pt-2 pb-5 pointer-events-none"
    >
      <div className="pointer-events-auto max-w-[358px] mx-auto h-[68px] p-1.5 rounded-full bg-white border border-[rgba(38,38,38,0.08)] shadow-[0_8px_24px_0_rgba(8,46,38,0.16)] flex items-center justify-around">
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`flex-1 flex flex-col items-center justify-center h-[56px] rounded-full transition-all px-1 ${
              item.isActive
                ? 'bg-[#f0f5ef] text-[#075065] font-extrabold'
                : 'text-[#6b6b6b] font-bold hover:text-[#262626]'
            }`}
          >
            <img src={item.iconSrc} alt="" className="w-6 h-6 object-contain" aria-hidden="true" />
            <span className="text-[12px] leading-[16px] mt-0.5 tracking-tight truncate max-w-[78px]">
              {item.label}
            </span>
          </Link>
        ))}
      </div>
    </nav>
  );
};
