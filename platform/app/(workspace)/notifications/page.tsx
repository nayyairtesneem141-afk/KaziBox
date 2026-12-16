'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Chip, EmptyState, ListRow } from '@kazibox/ui';
import { useSession } from '@/lib/useSession';
import { useTranslation, localize } from '@/lib/i18n';
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '@/lib/notifications';
import { NotificationItem } from '@kazibox/sdk';

export default function NotificationsPage() {
  const router = useRouter();
  const { workspace } = useSession();
  const { language } = useTranslation();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'billing'>('all');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!workspace) return;
    setLoading(true);
    const list = await getNotifications(workspace.company_id);
    setNotifications(list);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [workspace?.company_id]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const filtered = useMemo(() => {
    if (filter === 'unread') return notifications.filter((n) => !n.read);
    if (filter === 'billing') {
      return notifications.filter(
        (n) =>
          (n.link || '').includes('/billing') ||
          JSON.stringify(n.title).toLowerCase().includes('abonnement') ||
          JSON.stringify(n.title).toLowerCase().includes('subscription')
      );
    }
    return notifications;
  }, [notifications, filter]);

  const handleMarkAll = async () => {
    if (!workspace) return;
    await markAllNotificationsAsRead(workspace.company_id);
    await load();
  };

  const handleOpen = async (n: NotificationItem) => {
    await markNotificationAsRead(n.id);
    await load();
    if (n.link) router.push(n.link);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-[26px] leading-[30px] font-extrabold text-[#262626]">
          {language === 'fr' ? 'Notifications' : 'Notifications'}
        </h1>
        {unreadCount > 0 && (
          <Button variant="primary" size="sm" onClick={handleMarkAll}>
            {language === 'fr' ? 'Tout marquer comme lu' : 'Mark all as read'}
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <Chip active={filter === 'all'} onClick={() => setFilter('all')}>
          {language === 'fr' ? 'Toutes' : 'All'}
        </Chip>
        <Chip active={filter === 'unread'} onClick={() => setFilter('unread')}>
          {language === 'fr' ? `Non lues (${unreadCount})` : `Unread (${unreadCount})`}
        </Chip>
        <Chip active={filter === 'billing'} onClick={() => setFilter('billing')}>
          {language === 'fr' ? 'Abonnement' : 'Subscription'}
        </Chip>
      </div>

      {loading ? (
        <div className="py-12 text-center text-[#6b6b6b]">
          {language === 'fr' ? 'Chargement...' : 'Loading...'}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={language === 'fr' ? 'Aucune notification' : 'No notifications'}
          description={
            language === 'fr'
              ? 'Vous êtes à jour sur toutes vos activités.'
              : 'You are all caught up.'
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <ListRow
              key={n.id}
              title={localize(n.title, language)}
              subtitle={localize(n.message, language)}
              icon={<span>{!n.read ? '🔔' : '✓'}</span>}
              tileClassName={!n.read ? 'bg-[#b7e94b] text-[#075065]' : 'bg-[#f5f5f3] text-[#6b6b6b]'}
              onClick={() => handleOpen(n)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
