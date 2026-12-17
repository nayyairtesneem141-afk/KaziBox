'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AppRow,
  Badge,
  BottomSheet,
  Button,
  Card,
  CheckmarkRow,
  ChoiceRow,
} from '@kazibox/ui';
import { useTranslation, localize, localizeArray } from '@/lib/i18n';
import { useSession } from '@/lib/useSession';
import { getModule, getModules, activateModule } from '@/lib/modules';
import { getSubscription } from '@/lib/billing';
import { getModuleAssetIcon } from '@/lib/assets';
import { ModuleManifest, Subscription } from '@kazibox/sdk';

export default function ModulePresentationPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const { t, language } = useTranslation();
  const { user, workspace, allWorkspaces, switchCompany } = useSession();

  const [moduleData, setModuleData] = useState<ModuleManifest | null>(null);
  const [similarModules, setSimilarModules] = useState<ModuleManifest[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeScreenshot, setActiveScreenshot] = useState(0);
  const [chooseBusinessOpen, setChooseBusinessOpen] = useState(false);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>('');
  const [activating, setActivating] = useState(false);

  const role = user?.role || 'worker';
  const isOwner = Boolean(user && (role === 'owner' || role === 'platform_admin'));

  const loadData = async () => {
    if (!slug) return;
    setLoading(true);
    const [mod, allMods, sub] = await Promise.all([
      getModule(slug),
      getModules(),
      workspace ? getSubscription(workspace.company_id) : Promise.resolve(null),
    ]);
    setModuleData(mod);
    if (mod) {
      setSimilarModules(
        allMods
          .filter((m) => m.id !== mod.id && m.status === 'published')
          .slice(0, 3)
      );
    }
    setSubscription(sub);
    if (workspace?.company_id) {
      setSelectedWorkspaceId(workspace.company_id);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [slug, workspace?.company_id]);

  // Esc key closes gallery viewer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGalleryOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#075065] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!moduleData) {
    return (
      <div className="max-w-md mx-auto my-12 text-center space-y-4">
        <h2 className="text-xl font-extrabold text-[#262626]">{t('catalogue.module_not_found')}</h2>
        <Link href="/modules/catalogue">
          <Button variant="outline">&larr; {t('catalogue.back_to_catalogue')}</Button>
        </Link>
      </div>
    );
  }

  const moduleName = localize(moduleData.name, language) || moduleData.id;
  const moduleTagline = localize(moduleData.tagline, language);
  const moduleDescription = localize(moduleData.description, language) || moduleTagline;
  const features = localizeArray(moduleData.features, language);
  const screenshots = Array.isArray(moduleData.screenshots) ? moduleData.screenshots : [];

  const isFree = moduleData.pricing_type === 'free';
  const isSubscribed =
    isFree ||
    Boolean(
      subscription &&
        (subscription.status === 'active' || subscription.status === 'expiring_soon') &&
        (subscription.planId === 'all_access' || subscription.includedModuleIds.includes(moduleData.id))
    );

  const isComingSoon = moduleData.status === 'coming_soon';

  const priceStr = isFree
    ? t('catalogue.badge_free')
    : moduleData.pricePerMonth
    ? `${moduleData.pricePerMonth.amount.toLocaleString()} ${moduleData.pricePerMonth.currency} ${t('billing.per_month')}`
    : t('billing.custom_price');

  const performActivation = async (targetCompanyId: string) => {
    if (isFree) {
      router.push(moduleData.entryUrl || `/modules/${moduleData.slug}`);
      return;
    }
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/modules/catalogue/${moduleData.slug || moduleData.id}`)}`);
      return;
    }
    if (!isOwner) return;

    if (workspace && targetCompanyId !== workspace.company_id) {
      await switchCompany(targetCompanyId);
    }

    if (isSubscribed) {
      setActivating(true);
      await activateModule(targetCompanyId, moduleData.id);
      setActivating(false);
      router.push(moduleData.entryUrl || `/modules/${moduleData.slug}`);
    } else {
      router.push(`/billing?plan=single&module=${moduleData.id}`);
    }
  };

  const handlePrimaryAction = async () => {
    if (isFree) {
      router.push(moduleData.entryUrl || `/modules/${moduleData.slug}`);
      return;
    }
    if (!user || !workspace) {
      router.push(`/login?redirect=${encodeURIComponent(`/modules/catalogue/${moduleData.slug || moduleData.id}`)}`);
      return;
    }
    if (allWorkspaces.length > 1) {
      setChooseBusinessOpen(true);
      return;
    }
    await performActivation(workspace.company_id);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-[#6b6b6b] font-semibold">
        <Link href="/modules/catalogue" className="hover:text-[#075065]">
          {language === 'fr' ? 'Applications' : 'Applications'}
        </Link>
        <span>&rsaquo;</span>
        <span className="text-[#262626] font-bold">{moduleName}</span>
      </div>

      {/* Hero + Activation Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-[28px] bg-[#075065] text-white p-6 sm:p-8 shadow-[0_8px_24px_0_rgba(8,46,38,0.16)] space-y-4">
          <div className="w-14 h-14 rounded-[18px] bg-white/15 flex items-center justify-center p-2">
            <img
              src={getModuleAssetIcon(moduleData.slug || moduleData.id, moduleData.category)}
              alt=""
              className="w-10 h-10 object-contain"
              aria-hidden="true"
            />
          </div>
          <h1 className="text-[28px] leading-[36px] font-extrabold text-white">{moduleName}</h1>
          <p className="text-[16px] leading-[24px] text-[#e6f4f5]">{moduleDescription}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge variant={isFree ? 'free' : 'included'} size="sm">
              {isFree
                ? language === 'fr'
                  ? 'Outil gratuit'
                  : 'Free tool'
                : language === 'fr'
                ? 'Application professionnelle'
                : 'Business app'}
            </Badge>
            <Badge variant="neutral" size="sm">
              {moduleData.category}
            </Badge>
          </div>
        </div>

        <Card padding="lg" className="flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] font-bold text-[#6b6b6b]">
                {isFree
                  ? language === 'fr'
                    ? 'Accès immédiat'
                    : 'Instant access'
                  : language === 'fr'
                  ? 'Tarif'
                  : 'Pricing'}
              </span>
              <Badge variant={isFree ? 'free' : isSubscribed ? 'included' : 'neutral'} size="sm">
                {isFree
                  ? language === 'fr'
                    ? 'Gratuit'
                    : 'Free'
                  : isSubscribed
                  ? language === 'fr'
                    ? 'Inclus'
                    : 'Included'
                  : language === 'fr'
                  ? 'Flex'
                  : 'Flex'}
              </Badge>
            </div>
            <p className="text-[21px] font-extrabold text-[#262626]">{priceStr}</p>
            <p className="text-[14px] text-[#6b6b6b]">
              {isComingSoon
                ? language === 'fr'
                  ? 'Bientôt disponible sur la plateforme.'
                  : 'Coming soon to KaziBox.'
                : isSubscribed
                ? language === 'fr'
                  ? 'Prêt à être ouvert dans votre espace.'
                  : 'Ready to launch in your workspace.'
                : language === 'fr'
                ? 'Activé en un clic via votre abonnement Flex.'
                : 'Activate in one click with your Flex plan.'}
            </p>
          </div>

          <Button
            variant="primary"
            fullWidth
            size="lg"
            disabled={isComingSoon || (Boolean(user) && !isFree && !isOwner && !isSubscribed)}
            isLoading={activating}
            onClick={handlePrimaryAction}
          >
            {isComingSoon
              ? language === 'fr'
                ? 'Bientôt disponible'
                : 'Coming soon'
              : isFree
              ? language === 'fr'
                ? 'Utiliser gratuitement'
                : 'Use for free'
              : isSubscribed
              ? language === 'fr'
                ? 'Ouvrir / Activer'
                : 'Open / Activate'
              : language === 'fr'
              ? 'Activer'
              : 'Activate'}
          </Button>
        </Card>
      </div>

      {/* Screenshots / Previews */}
      {screenshots.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[21px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Aperçus' : 'Previews'}
            </h2>
            {screenshots.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setActiveScreenshot(0);
                  setGalleryOpen(true);
                }}
                className="text-[15px] font-bold text-[#075065] hover:underline cursor-pointer"
              >
                {language === 'fr' ? 'Voir la galerie →' : 'View gallery →'}
              </button>
            )}
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {screenshots.map((src, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActiveScreenshot(idx);
                  setGalleryOpen(true);
                }}
                className="w-[180px] sm:w-[220px] shrink-0 rounded-[24px] overflow-hidden border border-[rgba(38,38,38,0.08)] bg-white p-2 hover:shadow-md transition-shadow cursor-pointer text-left"
              >
                <img
                  src={src}
                  alt={`${moduleName} ${idx + 1}`}
                  className="w-full h-[240px] object-cover rounded-[18px] bg-[#f5f5f3]"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Features ("Ce que vous pouvez faire") */}
      {features.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-[21px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'Ce que vous pouvez faire' : 'What you can do'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {features.map((feat, idx) => (
              <CheckmarkRow key={idx} label={feat} />
            ))}
          </div>
        </section>
      )}

      {/* Similar Apps */}
      {similarModules.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[21px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Applications similaires' : 'Similar applications'}
            </h2>
            <Link href="/modules/catalogue" className="text-[15px] font-bold text-[#075065] hover:underline">
              {language === 'fr' ? 'Voir tout →' : 'See all →'}
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {similarModules.map((sim) => (
              <AppRow
                key={sim.id}
                title={localize(sim.name, language)}
                subtitle={localize(sim.tagline, language)}
                icon={<span className="text-xl">{sim.logo || '📦'}</span>}
                badge={
                  sim.pricing_type === 'free' ? (
                    <Badge variant="free" size="sm">
                      {language === 'fr' ? 'Gratuit' : 'Free'}
                    </Badge>
                  ) : (
                    <Badge variant="included" size="sm">
                      {language === 'fr' ? 'Inclus' : 'Included'}
                    </Badge>
                  )
                }
                onClick={() => router.push(`/modules/catalogue/${sim.slug || sim.id}`)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Gallery Modal */}
      {galleryOpen && screenshots.length > 0 && (
        <div className="fixed inset-0 z-50 bg-[#262626]/90 flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-white rounded-[28px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[18px] font-extrabold text-[#262626]">
                  {moduleName} • {language === 'fr' ? 'Aperçus' : 'Previews'}
                </h3>
                <p className="text-xs font-bold text-[#6b6b6b]">
                  {activeScreenshot + 1} / {screenshots.length}
                </p>
              </div>
              <Button variant="round-stone" onClick={() => setGalleryOpen(false)} aria-label="Fermer">
                ✕
              </Button>
            </div>
            <img
              src={screenshots[activeScreenshot]}
              alt={`${moduleName} preview ${activeScreenshot + 1}`}
              className="w-full max-h-[65vh] object-contain rounded-[18px] bg-[#f5f5f3]"
            />
            {screenshots.length > 1 && (
              <div className="flex items-center justify-between">
                <Button
                  variant="round-stone"
                  onClick={() =>
                    setActiveScreenshot((prev) => (prev - 1 + screenshots.length) % screenshots.length)
                  }
                >
                  &lt;
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setActiveScreenshot((prev) => (prev + 1) % screenshots.length)}
                >
                  &gt;
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 2: Choose Business Sheet */}
      <BottomSheet
        isOpen={chooseBusinessOpen}
        onClose={() => setChooseBusinessOpen(false)}
        title={
          language === 'fr'
            ? 'Pour quelle activité souhaitez-vous utiliser cette application ?'
            : 'Which business would you like to use this app for?'
        }
        surface="stone"
      >
        <div className="space-y-3">
          {allWorkspaces.map((ws) => (
            <ChoiceRow
              key={ws.company_id}
              title={ws.name}
              subtitle={`${ws.country} • ${ws.currency}`}
              icon={<span>🏪</span>}
              selected={selectedWorkspaceId === ws.company_id}
              onClick={() => setSelectedWorkspaceId(ws.company_id)}
            />
          ))}
          <Link
            href="/new-workspace"
            className="flex items-center gap-3 p-4 rounded-[24px] bg-white border border-[rgba(38,38,38,0.08)] font-bold text-[#075065] hover:bg-[#e8f5e6] transition-colors"
          >
            <span className="w-10 h-10 rounded-full bg-[#e8f5e6] flex items-center justify-center">+</span>
            <span>{language === 'fr' ? 'Ajouter une activité' : 'Add a business'}</span>
          </Link>
          <Button
            variant="primary"
            fullWidth
            isLoading={activating}
            onClick={() => {
              setChooseBusinessOpen(false);
              performActivation(selectedWorkspaceId || workspace!.company_id);
            }}
          >
            {language === 'fr' ? 'Activer l’application' : 'Activate application'}
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
