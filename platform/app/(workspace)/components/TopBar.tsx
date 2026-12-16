'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Avatar, Badge, Button, SearchBar } from '@kazibox/ui';
import { useSession } from '@/lib/useSession';
import { useTranslation, localize } from '@/lib/i18n';
import { usePwa } from '@/lib/pwa';
import { platformConfig } from '@/config';
import { getNotifications, markAllNotificationsAsRead, markNotificationAsRead } from '@/lib/notifications';
import { NotificationItem } from '@kazibox/sdk';
import { useAudioAndVoice } from '../../components/AudioAndVoiceProvider';

export const TopBar: React.FC = () => {
  const router = useRouter();
  const { user, workspace, allWorkspaces, switchCompany, signOut } = useSession();
  const { t, language, setLanguage } = useTranslation();
  const { isInstallable, installApp, isIOS, openIOSPrompt, isInstalled } = usePwa();
  const { openVoiceSearch } = useAudioAndVoice();

  const [wsDropdownOpen, setWsDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const wsRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const isAuthenticated = Boolean(user);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wsRef.current && !wsRef.current.contains(e.target as Node)) {
        setWsDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifDropdownOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch notifications when authenticated
  useEffect(() => {
    if (workspace && isAuthenticated) {
      getNotifications(workspace.company_id).then(setNotifications);
    } else {
      setNotifications([]);
    }
  }, [workspace, isAuthenticated]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    if (!workspace) return;
    await markAllNotificationsAsRead(workspace.company_id);
    const updated = await getNotifications(workspace.company_id);
    setNotifications(updated);
  };

  const handleNotificationClick = async (notif: NotificationItem) => {
    await markNotificationAsRead(notif.id);
    if (workspace) {
      const updated = await getNotifications(workspace.company_id);
      setNotifications(updated);
    }
    if (notif.link) {
      router.push(notif.link);
      setNotifDropdownOpen(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      router.push('/search');
      return;
    }
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="h-[60px] sm:h-[68px] bg-white border-b border-[rgba(38,38,38,0.08)] sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Logo + Workspace Switcher (when signed in) + Desktop Global Search */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {/* Mobile Brand Logo */}
        <Link href={isAuthenticated ? '/dashboard' : '/'} className="md:hidden shrink-0">
          <img
            src={platformConfig.logo}
            alt={platformConfig.platformName}
            className="h-6 w-auto object-contain"
          />
        </Link>

        {/* Desktop Search Bar */}
        <form onSubmit={handleSearchSubmit} className="hidden md:block w-full max-w-[380px]">
          <SearchBar
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === 'fr'
                ? 'Une application, un métier, une profession'
                : 'An app, a trade, a profession'
            }
            containerClassName="!min-h-[44px] rounded-full"
            onVoiceClick={openVoiceSearch}
          />
        </form>

        {/* Workspace Switcher (authenticated only) */}
        {isAuthenticated && (
          <div className="relative" ref={wsRef}>
            <button
              onClick={() => setWsDropdownOpen(!wsDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[rgba(38,38,38,0.08)] bg-[#faf8f7] hover:bg-[#f0f0ed] transition-all min-h-[42px] text-left cursor-pointer"
              aria-label={t('nav.switch_workspace')}
            >
              <div className="w-7 h-7 rounded-full bg-[#e8f5e6] text-[#075065] font-extrabold flex items-center justify-center text-xs shrink-0">
                {workspace?.name ? workspace.name.charAt(0).toUpperCase() : 'W'}
              </div>
              <span className="text-sm font-bold text-[#262626] truncate max-w-[100px] sm:max-w-[160px]">
                {workspace?.name || 'Workspace'}
              </span>
              <svg
                className={`w-4 h-4 text-[#6b6b6b] transition-transform duration-200 shrink-0 ${
                  wsDropdownOpen ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {wsDropdownOpen && (
              <div className="absolute left-0 mt-2 w-72 bg-white rounded-[24px] shadow-[0_8px_24px_0_rgba(38,38,38,0.16)] border border-[rgba(38,38,38,0.08)] py-2 z-50">
                <div className="px-4 py-2 border-b border-[rgba(38,38,38,0.08)]">
                  <p className="text-xs font-extrabold text-[#6b6b6b] uppercase tracking-wider">
                    {t('nav.workspaces')}
                  </p>
                </div>

                <div className="max-h-60 overflow-y-auto py-1">
                  {allWorkspaces.map((ws) => (
                    <button
                      key={ws.id}
                      onClick={() => {
                        switchCompany(ws.company_id);
                        setWsDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 flex items-center justify-between hover:bg-[#f5f5f3] transition-colors min-h-[44px] ${
                        workspace?.company_id === ws.company_id ? 'bg-[#f0f5ef]' : ''
                      }`}
                    >
                      <div className="flex flex-col truncate pr-2">
                        <span className="text-sm font-bold text-[#262626] truncate">{ws.name}</span>
                        <span className="text-xs text-[#6b6b6b]">
                          {ws.country} &bull; {ws.currency}
                        </span>
                      </div>
                      {workspace?.company_id === ws.company_id && (
                        <span className="text-[#075065] font-extrabold text-sm">✓</span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="border-t border-[rgba(38,38,38,0.08)] pt-1 px-2">
                  <Link
                    href="/new-workspace"
                    onClick={() => setWsDropdownOpen(false)}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-bold text-[#075065] hover:bg-[#e8f5e6] rounded-full transition-colors min-h-[44px]"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>{t('nav.new_workspace')}</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls: Mobile Search + Language Switch + Auth / Notifications & Account */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Mobile Round Search Button */}
        <button
          type="button"
          onClick={() => router.push('/search')}
          aria-label={language === 'fr' ? 'Rechercher' : 'Search'}
          className="md:hidden w-[44px] h-[44px] rounded-full bg-[#f5f5f3] hover:bg-[#ededea] text-[#262626] flex items-center justify-center shrink-0 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>

        {/* Language Switch (Desktop & Tablet) */}
        <div className="hidden sm:flex items-center bg-[#f5f5f3] rounded-full p-1 border border-[rgba(38,38,38,0.08)]">
          <button
            onClick={() => setLanguage('fr')}
            className={`px-3 py-1 rounded-full text-xs font-extrabold min-h-[34px] transition-all cursor-pointer ${
              language === 'fr' ? 'bg-[#075065] text-white' : 'text-[#6b6b6b] hover:text-[#262626]'
            }`}
            title="Français"
          >
            FR
          </button>
          <button
            onClick={() => setLanguage('en')}
            className={`px-3 py-1 rounded-full text-xs font-extrabold min-h-[34px] transition-all cursor-pointer ${
              language === 'en' ? 'bg-[#075065] text-white' : 'text-[#6b6b6b] hover:text-[#262626]'
            }`}
            title="English"
          >
            EN
          </button>
        </div>

        {!isAuthenticated ? (
          <>
            <Link href="/login" className="hidden md:inline-block">
              <Button variant="ghost" size="sm">
                {language === 'fr' ? 'Se connecter' : 'Sign in'}
              </Button>
            </Link>
            <Link href="/register" className="hidden md:inline-block">
              <Button variant="primary" size="sm">
                {language === 'fr' ? 'Créer mon compte gratuit' : 'Create free account'}
              </Button>
            </Link>
            <Link href="/login" className="md:hidden">
              <Button variant="primary" size="sm">
                {language === 'fr' ? 'Se connecter' : 'Sign in'}
              </Button>
            </Link>
          </>
        ) : (
          <>
            {/* Notifications Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="w-[44px] h-[44px] rounded-full bg-white border border-[rgba(38,38,38,0.08)] text-[#262626] hover:bg-[#f5f5f3] transition-colors relative flex items-center justify-center cursor-pointer"
                aria-label={t('notifications.title')}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#b42318] text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-[24px] shadow-[0_8px_24px_0_rgba(38,38,38,0.16)] border border-[rgba(38,38,38,0.08)] py-3 z-50">
                  <div className="px-4 pb-2 border-b border-[rgba(38,38,38,0.08)] flex items-center justify-between">
                    <span className="font-extrabold text-base text-[#262626]">
                      {t('notifications.title')}
                      {unreadCount > 0 && (
                        <span className="ml-2 text-xs text-[#075065] font-bold">
                          ({unreadCount} {t('notifications.unread')})
                        </span>
                      )}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs font-bold text-[#075065] hover:underline"
                      >
                        {t('notifications.mark_all_read')}
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-[rgba(38,38,38,0.06)]">
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-sm text-[#6b6b6b]">
                        {t('notifications.empty')}
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => handleNotificationClick(n)}
                          className={`p-3.5 hover:bg-[#f5f5f3] cursor-pointer transition-colors ${
                            !n.read ? 'bg-[#f0f5ef]' : ''
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${
                                !n.read ? 'bg-[#075065]' : 'bg-transparent'
                              }`}
                            />
                            <div className="flex-1">
                              <p className="text-sm font-bold text-[#262626] leading-snug">
                                {localize(n.title, language)}
                              </p>
                              <p className="text-xs text-[#6b6b6b] mt-1 leading-relaxed">
                                {localize(n.message, language)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Account Menu */}
            <div className="relative" ref={userRef}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-full border border-[rgba(38,38,38,0.08)] hover:bg-[#f5f5f3] transition-all min-h-[44px] cursor-pointer"
                aria-label="User menu"
              >
                <Avatar name={user?.name || 'User'} size="sm" />
                <div className="hidden sm:flex flex-col text-left pr-1">
                  <span className="text-sm font-bold text-[#262626] leading-none">{user?.name}</span>
                  <span className="text-xs text-[#6b6b6b] capitalize mt-0.5">
                    {user?.role ? t(`roles.${user.role}`) : ''}
                  </span>
                </div>
                <svg className="w-4 h-4 text-[#6b6b6b] hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-[24px] shadow-[0_8px_24px_0_rgba(38,38,38,0.16)] border border-[rgba(38,38,38,0.08)] py-2 z-50">
                  <div className="px-4 py-3 border-b border-[rgba(38,38,38,0.08)]">
                    <p className="text-sm font-extrabold text-[#262626]">{user?.name}</p>
                    <p className="text-xs text-[#6b6b6b] truncate">{user?.email}</p>
                    <div className="mt-2">
                      <Badge
                        variant={
                          user?.role === 'owner'
                            ? 'yellow'
                            : user?.role === 'platform_admin'
                            ? 'purple'
                            : user?.role === 'manager'
                            ? 'green'
                            : 'gray'
                        }
                        size="sm"
                      >
                        {user?.role ? t(`roles.${user.role}`) : ''}
                      </Badge>
                    </div>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-[#262626] hover:bg-[#f5f5f3] transition-colors min-h-[44px]"
                    >
                      <svg className="w-5 h-5 text-[#6b6b6b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>{t('nav.profile')}</span>
                    </Link>

                    {!isInstalled && isInstallable && (
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          if (isIOS) {
                            openIOSPrompt();
                          } else {
                            installApp();
                          }
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#075065] bg-[#e8f5e6] hover:bg-[#d4e5da] transition-colors min-h-[44px]"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        <span>{t('common.install_app')}</span>
                      </button>
                    )}

                    <div className="border-t border-[rgba(38,38,38,0.08)] my-1" />

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        signOut();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#b42318] hover:bg-[#fbe6ee] transition-colors min-h-[44px]"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
};
