'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from '@/lib/useSession';
import { AppShell } from '../components/AppShell';

const PUBLIC_DISCOVERY_PREFIXES = [
  '/modules/catalogue',
  '/catalogue',
  '/modules-catalogue',
  '/directory',
  '/modules/tool-qr-code',
  '/modules/tool-image-compressor',
  '/modules/tool-margin-calculator',
  '/modules/tool-img-to-pdf',
];

function isPublicDiscoveryPath(pathname: string): boolean {
  return PUBLIC_DISCOVERY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function ProtectedShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, isLoading } = useSession();

  const isPublic = isPublicDiscoveryPath(pathname || '');

  useEffect(() => {
    if (!isPublic && !isLoading && !session) {
      router.push('/login');
    }
  }, [isPublic, isLoading, session, router]);

  if (isPublic) {
    return <AppShell>{children}</AppShell>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f5f5f3] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-4 border-[#075065] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-base font-semibold text-[#6b6b6b]">Chargement de votre espace...</p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return <AppShell>{children}</AppShell>;
}

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedShell>{children}</ProtectedShell>;
}
