'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from '@/lib/useSession';
import { useTranslation, localize } from '@/lib/i18n';
import { platformConfig } from '@/config';
import { getModules } from '@/lib/modules';
import { getSubscription } from '@/lib/billing';
import { ModuleManifest } from '@kazibox/sdk';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { user, workspace } = useSession();
  const { t, language } = useTranslation();

  const [activeModules, setActiveModules] = useState<ModuleManifest[]>([]);

  const isAuthenticated = Boolean(user);
  const role = user?.role || 'worker';
  const isOwner = isAuthenticated && (role === 'owner' || role === 'platform_admin');
  const isPlatformAdmin = isAuthenticated && role === 'platform_admin';
  const isManager = isAuthenticated && role === 'manager';
  const isWorker = isAuthenticated && role === 'worker';

  // Load active modules for current workspace when signed in
  useEffect(() => {
    let isMounted = true;
    async function fetchActive() {
      if (!workspace) {
        setActiveModules([]);
        return;
      }
      const [allMods, sub] = await Promise.all([
        getModules(),
        getSubscription(workspace.company_id),
      ]);
      if (!isMounted) return;

      if (sub && (sub.status === 'active' || sub.status === 'expiring_soon')) {
        if (sub.planId === 'all_access') {
          setActiveModules(allMods.filter((m) => m.status === 'published'));
        } else {
          setActiveModules(allMods.filter((m) => sub.includedModuleIds?.includes(m.id)));
        }
      } else {
        setActiveModules([]);
      }
    }

    fetchActive();
    return () => {
      isMounted = false;
    };
  }, [workspace, pathname]);

  const discoveryItems = [
    {
      label: language === 'fr' ? 'Accueil' : 'Home',
      href: '/',
      exact: true,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      label: language === 'fr' ? 'Mon métier' : 'My trade',
      href: '/modules/catalogue?view=trade',
      matchPath: '/modules/catalogue',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      label: language === 'fr' ? 'Ce que je veux faire' : 'What I want to do',
      href: '/modules/catalogue?view=need',
      matchPath: '/modules/catalogue',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
    },
    {
      label: language === 'fr' ? 'Près de moi' : 'Near me',
      href: '/directory',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      label: language === 'fr' ? 'Trouver une application' : 'Find an app',
      href: '/modules/catalogue',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      label: language === 'fr' ? 'Outils gratuits' : 'Free tools',
      href: '/tools',
      matchPath: '/tools',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      ),
    },
  ];

  // Role-gated MON ESPACE navigation items (preserving existing destinations & RBAC)
  const spaceItems = [
    {
      label: t('nav.my_modules'),
      href: '/modules/my-modules',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      visible: isAuthenticated && !isWorker,
    },
    {
      label: language === 'fr' ? 'Mes entreprises' : 'My businesses',
      href: '/new-workspace',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      visible: isOwner,
    },
    {
      label: t('nav.billing'),
      href: '/billing',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
      visible: isOwner,
    },
    {
      label: t('nav.home'),
      href: '/dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      visible: isAuthenticated && !isWorker,
    },
    {
      label: t('nav.team'),
      href: '/team',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      visible: isOwner,
    },
    {
      label: language === 'fr' ? 'Notifications' : 'Notifications',
      href: '/notifications',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      ),
      visible: isAuthenticated,
    },
  ];

  const renderNavLink = (href: string, label: string, icon: React.ReactNode, isActive: boolean) => (
    <Link
      key={href + label}
      href={href}
      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-[14px] leading-[20px] min-h-[42px] transition-all ${
        isActive
          ? 'bg-[#f0f5ef] text-[#075065] font-extrabold'
          : 'text-[#262626] font-semibold hover:bg-[#f5f5f3]'
      }`}
    >
      <span className={isActive ? 'text-[#075065]' : 'text-[#6b6b6b]'}>{icon}</span>
      <span className="truncate">{label}</span>
    </Link>
  );

  return (
    <aside className="w-64 bg-white border-r border-[rgba(38,38,38,0.08)] flex-col shrink-0 hidden md:flex min-h-screen">
      {/* Brand Logo Header */}
      <div className="h-[68px] px-5 border-b border-[rgba(38,38,38,0.08)] flex items-center justify-between">
        <Link href={isAuthenticated && !isWorker ? '/dashboard' : '/'} className="flex items-center gap-2">
          <img
            src={platformConfig.logo}
            alt={platformConfig.platformName}
            className="h-8 w-auto object-contain"
          />
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3.5 space-y-5 overflow-y-auto">
        {/* Discovery Navigation */}
        <div className="space-y-1">
          {discoveryItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : item.matchPath
              ? pathname.startsWith(item.matchPath) && item.href === '/modules/catalogue'
              : pathname === item.href || pathname.startsWith(item.href);
            return renderNavLink(item.href, item.label, item.icon, isActive);
          })}
        </div>

        {/* MON ESPACE Section */}
        {isAuthenticated && (
          <div className="pt-3 border-t border-[rgba(38,38,38,0.08)]">
            <div className="px-3.5 pb-1.5">
              <span className="text-[11px] font-extrabold text-[#6b6b6b] uppercase tracking-wider">
                {language === 'fr' ? 'Mon espace' : 'My space'}
              </span>
            </div>
            <div className="space-y-1">
              {spaceItems
                .filter((item) => item.visible)
                .map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== '/dashboard' && pathname.startsWith(item.href));
                  return renderNavLink(item.href, localize(item.label, language), item.icon, isActive);
                })}
            </div>
          </div>
        )}

        {/* Activated Modules Dynamic Section */}
        {isAuthenticated && activeModules.length > 0 && (
          <div className="pt-3 border-t border-[rgba(38,38,38,0.08)]">
            <div className="px-3.5 pb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#6b6b6b] uppercase tracking-wider">
                {isWorker ? t('sidebar.my_assigned_module') || 'Mon Module' : t('sidebar.active_modules_section')}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#e8f5e6] text-[#075065]">
                {activeModules.length}
              </span>
            </div>

            <div className="space-y-1 mt-1">
              {activeModules.map((mod) => {
                const modName = localize(mod.name, language) || mod.id;

                const isExternalSaaS =
                  mod.kind === 'external' ||
                  Boolean(mod.entryUrl && (mod.entryUrl.startsWith('http://') || mod.entryUrl.startsWith('https://')));

                const modHref = isExternalSaaS
                  ? `/api/v1/modules/${encodeURIComponent(mod.slug || mod.id)}/launch?redirect=true`
                  : mod.entryUrl || `/modules/${mod.slug || mod.id}`;

                const isActive =
                  pathname.startsWith(`/modules/${mod.slug || mod.id}`) ||
                  (Boolean(mod.entryUrl) && !isExternalSaaS && pathname.startsWith(mod.entryUrl));

                return (
                  <Link
                    key={mod.id}
                    href={modHref}
                    {...(isExternalSaaS ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={`flex items-center justify-between px-3.5 py-2 rounded-full font-bold text-xs min-h-[40px] transition-all ${
                      isActive
                        ? 'bg-[#f0f5ef] text-[#075065]'
                        : 'text-[#262626] hover:bg-[#f5f5f3]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className="text-base shrink-0">{mod.logo}</span>
                      <span className="truncate">{modName}</span>
                    </div>

                    <span
                      className="w-2 h-2 rounded-full shrink-0 ml-2"
                      style={{ backgroundColor: mod.accentColor }}
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Free Utilities Dynamic Section */}
        <div className="pt-3 border-t border-[rgba(38,38,38,0.08)]">
          <div className="px-3.5 pb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-[#6b6b6b] uppercase tracking-wider">
              {language === 'fr' ? 'Outils Gratuits' : 'Free Tools'}
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#ffc600] text-[#075065]">
              4
            </span>
          </div>

          <div className="space-y-1 mt-1">
            {[
              {
                id: 'tool-qr-code',
                name: { fr: 'Générateur QR', en: 'QR Code Generator' },
                icon: '📱',
                href: '/modules/tool-qr-code',
              },
              {
                id: 'tool-image-compressor',
                name: { fr: 'Compresseur Photo', en: 'Image Compressor' },
                icon: '🖼️',
                href: '/modules/tool-image-compressor',
              },
              {
                id: 'tool-margin-calculator',
                name: { fr: 'Calculateur Marge', en: 'Margin Calculator' },
                icon: '🧮',
                href: '/modules/tool-margin-calculator',
              },
              {
                id: 'tool-img-to-pdf',
                name: { fr: 'Convertisseur PDF', en: 'JPG to PDF' },
                icon: '📄',
                href: '/modules/tool-img-to-pdf',
              },
            ].map((tool) => {
              const isActive = pathname === tool.href || pathname.startsWith(tool.href);
              const toolName = localize(tool.name, language) || tool.id;

              return (
                <Link
                  key={tool.id}
                  href={tool.href}
                  className={`flex items-center gap-2.5 px-3.5 py-2 rounded-full font-bold text-xs min-h-[40px] transition-all ${
                    isActive
                      ? 'bg-[#f0f5ef] text-[#075065]'
                      : 'text-[#262626] hover:bg-[#f5f5f3]'
                  }`}
                >
                  <span className="text-base shrink-0">{tool.icon}</span>
                  <span className="truncate">{toolName}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Platform Admin Registry Section: Strictly visible only for platform_admin */}
        {isPlatformAdmin && (
          <div className="pt-3 border-t border-[rgba(38,38,38,0.08)]">
            <div className="px-3.5 pb-1.5">
              <span className="text-[11px] font-extrabold text-[#6b6b6b] uppercase tracking-wider">
                {t('sidebar.admin_section')}
              </span>
            </div>
            <div className="space-y-1 mt-1">
              {renderNavLink(
                '/admin/registry',
                t('admin.registry_nav'),
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>,
                pathname.startsWith('/admin/registry')
              )}
              {renderNavLink(
                '/admin/webhooks',
                t('webhooks.admin_nav') || 'Webhooks',
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>,
                pathname.startsWith('/admin/webhooks')
              )}
              {renderNavLink(
                '/admin/directory',
                t('nav.admin_directory') || 'Modération Annuaire',
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>,
                pathname.startsWith('/admin/directory')
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Bottom Pinned Help & Settings */}
      <div className="p-3.5 border-t border-[rgba(38,38,38,0.08)] space-y-1">
        {renderNavLink(
          '/help',
          language === 'fr' ? 'Aide et assistance' : 'Help & support',
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>,
          pathname.startsWith('/help')
        )}
        {(isOwner || isManager) &&
          renderNavLink(
            '/settings',
            t('nav.settings'),
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>,
            pathname.startsWith('/settings')
          )}
      </div>
    </aside>
  );
};
