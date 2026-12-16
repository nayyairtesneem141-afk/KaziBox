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
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      label: language === 'fr' ? 'Applis' : 'Apps',
      href: isAuthenticated && !isWorker ? '/modules/my-modules' : '/modules/catalogue',
      isActive: pathname.startsWith('/modules'),
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      label: language === 'fr' ? 'Près de moi' : 'Near me',
      href: '/directory',
      isActive: pathname.startsWith('/directory'),
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      label: language === 'fr' ? 'Compte' : 'Account',
      href: isAuthenticated ? '/profile' : '/login',
      isActive:
        pathname.startsWith('/profile') ||
        pathname.startsWith('/settings') ||
        pathname.startsWith('/billing') ||
        pathname.startsWith('/team'),
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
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
            <div className={item.isActive ? 'text-[#075065]' : 'text-[#6b6b6b]'}>{item.icon}</div>
            <span className="text-[12px] leading-[16px] mt-0.5 tracking-tight truncate max-w-[78px]">
              {item.label}
            </span>
          </Link>
        ))}
      </div>
    </nav>
  );
};
