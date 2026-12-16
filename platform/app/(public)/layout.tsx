'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { AppShell } from '../components/AppShell';

const AUTH_ROUTES = [
  '/login',
  '/register',
  '/onboarding',
  '/forgot-password',
  '/reset-password',
  '/new-workspace',
];

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  if (isAuthRoute) {
    return <>{children}</>;
  }

  return <AppShell>{children}</AppShell>;
}
