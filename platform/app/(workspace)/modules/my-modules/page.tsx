'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AppRow,
  Badge,
  BottomSheet,
  Button,
  Chip,
  EmptyState,
} from '@kazibox/ui';
import { useTranslation, localize } from '@/lib/i18n';
import { useSession } from '@/lib/useSession';
import { getModules, deactivateModule } from '@/lib/modules';
import { getSubscription } from '@/lib/billing';
import { getModuleAssetIcon } from '@/lib/assets';
import { ModuleManifest, Subscription } from '@kazibox/sdk';

export default function MyModulesPage() {
  const router = useRouter();
  const { language } = useTranslation();
  const { user, workspace } = useSession();

  const [modules, setModules] = useState<ModuleManifest[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState<'all' | 'active' | 'free'>('all');

  // Action Sheet & Deactivation confirmation state
  const [actionModule, setActionModule] = useState<ModuleManifest | null>(null);
  const [deactivatingModule, setDeactivatingModule] = useState<ModuleManifest | null>(null);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const role = user?.role || 'worker';
  const isOwner = role === 'owner' || role === 'platform_admin';

  const loadData = async () => {
    if (!workspace) return;
    setLoading(true);
    const [allMods, sub] = await Promise.all([
      getModules(),
      getSubscription(workspace.company_id),
    ]);
    setSubscription(sub);

    const freeMods = allMods.filter((m) => m.pricing_type === 'free');
    if (sub) {
      const activeList = allMods.filter((m) => {
        if (m.pricing_type === 'free') return true;
        const inc = sub.includedModuleIds || [];
        return (
          inc.includes(m.id) ||
          inc.includes(m.slug) ||
          (m.id === 'garage-auto' && inc.includes('garage')) ||
          (m.id === 'garage' && inc.includes('garage-auto'))
        );
      });
      setModules(activeList);
    } else {
      setModules(freeMods);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [workspace?.company_id]);

  const confirmDeactivation = async () => {
    if (!deactivatingModule || !workspace) return;
    setIsDeactivating(true);
    await deactivateModule(workspace.company_id, deactivatingModule.id);
    await loadData();
    setIsDeactivating(false);
    setDeactivatingModule(null);
  };

  const activePaidCount = useMemo(
    () => modules.filter((m) => m.pricing_type !== 'free').length,
    [modules]
  );
  const freeCount = useMemo(
    () => modules.filter((m) => m.pricing_type === 'free').length,
    [modules]
  );

  const visibleModules = useMemo(() => {
    if (filterTab === 'active') return modules.filter((m) => m.pricing_type !== 'free');
    if (filterTab === 'free') return modules.filter((m) => m.pricing_type === 'free');
    return modules;
  }, [modules, filterTab]);

  const openModuleApp = (mod: ModuleManifest) => {
    const isExternal =
      mod.kind === 'external' ||
      Boolean(mod.entryUrl && (mod.entryUrl.startsWith('http://') || mod.entryUrl.startsWith('https://')));
    if (isExternal) {
      window.open(
        `/api/v1/modules/${encodeURIComponent(mod.slug || mod.id)}/launch?redirect=true`,
        '_blank',
        'noopener,noreferrer'
      );
    } else {
      router.push(mod.entryUrl || `/modules/${mod.slug || mod.id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#075065] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[26px] leading-[30px] sm:text-[28px] sm:leading-[36px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'Mes applications' : 'My applications'}
          </h1>
          <p className="text-[15px] text-[#6b6b6b] mt-1">
            {subscription?.status === 'expired'
              ? language === 'fr'
                ? 'Votre abonnement a expiré. Renouvelez pour modifier vos applications payantes.'
                : 'Your subscription has expired. Renew to restore write access.'
              : language === 'fr'
              ? 'Ouvrez ou gérez les outils activés pour votre entreprise.'
              : 'Open or manage the tools activated for your business.'}
          </p>
        </div>

        <Link href="/modules/catalogue">
          <Button variant="primary" size="sm">
            {language === 'fr' ? 'Ajouter une application' : 'Add an application'}
          </Button>
        </Link>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <Chip active={filterTab === 'all'} onClick={() => setFilterTab('all')}>
          {language === 'fr' ? `Toutes (${modules.length})` : `All (${modules.length})`}
        </Chip>
        <Chip active={filterTab === 'active'} onClick={() => setFilterTab('active')}>
          {language === 'fr' ? `Actives (${activePaidCount})` : `Active (${activePaidCount})`}
        </Chip>
        <Chip active={filterTab === 'free'} onClick={() => setFilterTab('free')}>
          {language === 'fr' ? `Gratuites (${freeCount})` : `Free (${freeCount})`}
        </Chip>
      </div>

      {/* Apps List */}
      {visibleModules.length === 0 ? (
        <EmptyState
          icon={
            <img
              src="/assets/05-illustrations/etat-vide-applications.svg"
              alt=""
              className="w-[72px] h-[72px] object-contain"
              aria-hidden="true"
            />
          }
          title={language === 'fr' ? 'Aucune application ajoutée' : 'No application added'}
          description={
            language === 'fr'
              ? 'Ajoutez votre première application pour simplifier la gestion de votre activité.'
              : 'Add your first application to simplify running your business.'
          }
          actionLabel={language === 'fr' ? 'Ajouter une application' : 'Add an application'}
          onAction={() => router.push('/modules/catalogue')}
        />
      ) : (
        <div className="space-y-3">
          {visibleModules.map((mod) => {
            const isFree = mod.pricing_type === 'free';
            const modName = localize(mod.name, language) || mod.id;
            return (
              <AppRow
                key={mod.id}
                title={modName}
                subtitle={localize(mod.tagline, language)}
                tileClassName="bg-transparent"
                icon={
                  <img
                    src={getModuleAssetIcon(mod.slug || mod.id, mod.category)}
                    alt=""
                    className="w-12 h-12 rounded-[14px] object-contain"
                    aria-hidden="true"
                  />
                }
                badge={
                  isFree ? (
                    <Badge variant="free" size="sm">
                      {language === 'fr' ? 'Gratuit' : 'Free'}
                    </Badge>
                  ) : (
                    <Badge variant="included" size="sm">
                      {language === 'fr' ? 'Active' : 'Active'}
                    </Badge>
                  )
                }
                trailing={
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        openModuleApp(mod);
                      }}
                    >
                      {language === 'fr' ? 'Ouvrir' : 'Open'}
                    </Button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActionModule(mod);
                      }}
                      aria-label="Actions"
                      className="w-10 h-10 rounded-full bg-[#f5f5f3] hover:bg-[#ededea] text-[#262626] font-extrabold flex items-center justify-center cursor-pointer"
                    >
                      ⋯
                    </button>
                  </div>
                }
                onClick={() => setActionModule(mod)}
              />
            );
          })}
        </div>
      )}

      {/* App Actions Sheet */}
      <BottomSheet
        isOpen={Boolean(actionModule)}
        onClose={() => setActionModule(null)}
        title={actionModule ? localize(actionModule.name, language) : ''}
      >
        {actionModule && (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                const target = actionModule;
                setActionModule(null);
                router.push(`/modules/catalogue/${target.slug || target.id}`);
              }}
              className="w-full flex items-center justify-between p-4 rounded-[20px] bg-[#f5f5f3] hover:bg-[#ededea] font-bold text-[#262626] cursor-pointer"
            >
              <span>{language === 'fr' ? 'Voir la fiche produit' : 'View product page'}</span>
              <span>→</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const target = actionModule;
                setActionModule(null);
                openModuleApp(target);
              }}
              className="w-full flex items-center justify-between p-4 rounded-[20px] bg-[#f5f5f3] hover:bg-[#ededea] font-bold text-[#262626] cursor-pointer"
            >
              <span>{language === 'fr' ? 'Ouvrir l’application' : 'Open application'}</span>
              <span>→</span>
            </button>

            {isOwner && actionModule.pricing_type !== 'free' && (
              <button
                type="button"
                onClick={() => {
                  const target = actionModule;
                  setActionModule(null);
                  setDeactivatingModule(target);
                }}
                className="w-full text-left p-4 rounded-[20px] bg-[#fbe6ee] hover:bg-[#f8d0de] cursor-pointer"
              >
                <p className="font-bold text-[#b42318]">
                  {language === 'fr' ? 'Désactiver' : 'Deactivate'}
                </p>
                <p className="text-xs text-[#6b6b6b] mt-0.5">
                  {language === 'fr'
                    ? 'Vos données sont gardées 30 jours.'
                    : 'Your data is kept for 30 days.'}
                </p>
              </button>
            )}
          </div>
        )}
      </BottomSheet>

      {/* Deactivate Confirmation Dialog */}
      <BottomSheet
        isOpen={Boolean(deactivatingModule)}
        onClose={() => setDeactivatingModule(null)}
        title={
          deactivatingModule
            ? language === 'fr'
              ? `Désactiver ${localize(deactivatingModule.name, language)} ?`
              : `Deactivate ${localize(deactivatingModule.name, language)}?`
            : ''
        }
      >
        <div className="space-y-4">
          <p className="text-[15px] leading-[22px] text-[#262626]">
            {language === 'fr'
              ? 'L’application disparaîtra de « Mes applications ». Vos données sont gardées 30 jours si vous la réactivez.'
              : 'The app will disappear from My Applications. Your data is kept for 30 days if you reactivate it.'}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => setDeactivatingModule(null)}>
              {language === 'fr' ? 'Annuler' : 'Cancel'}
            </Button>
            <Button
              variant="danger"
              isLoading={isDeactivating}
              onClick={confirmDeactivation}
            >
              {language === 'fr' ? 'Désactiver' : 'Deactivate'}
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
