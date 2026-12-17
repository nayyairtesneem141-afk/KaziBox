'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AppRow,
  Badge,
  BottomSheet,
  Button,
  Card,
  CategoryTile,
  Chip,
  EmptyState,
  SearchBar,
} from '@kazibox/ui';
import { useTranslation, localize } from '@/lib/i18n';
import { useSession } from '@/lib/useSession';
import { getModules, activateModule } from '@/lib/modules';
import { getSubscription } from '@/lib/billing';
import { ModuleManifest, Subscription } from '@kazibox/sdk';
import { getModuleAssetIcon, getNeedAssetIcon, getTradeAssetIcon } from '@/lib/assets';
import { useAudioAndVoice } from '../../../components/AudioAndVoiceProvider';

const NEED_CHIPS = [
  { id: 'all', fr: 'Tous les besoins', en: 'All needs', icon: '⊞' },
  { id: 'sell', fr: 'Vendre', en: 'Sell', icon: '🏪', match: ['commerce', 'retail', 'salon', 'beauty', 'pos'] },
  { id: 'expenses', fr: 'Dépenses', en: 'Expenses', icon: '💸', match: ['finance', 'accounting', 'operations', 'utilities'] },
  { id: 'stock', fr: 'Stock', en: 'Stock', icon: '📦', match: ['pharmacy', 'stock', 'inventory', 'retail'] },
  { id: 'clients', fr: 'Clients', en: 'Customers', icon: '👥', match: ['salon', 'hospitality', 'hotel', 'service'] },
  { id: 'invoices', fr: 'Factures', en: 'Invoices', icon: '🧾', match: ['finance', 'accounting', 'utilities'] },
  { id: 'transport', fr: 'Transport', en: 'Transport', icon: '🚗', match: ['transport', 'garage', 'auto', 'fleet'] },
];

function CatalogueContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, language } = useTranslation();
  const { user, workspace } = useSession();
  const { openVoiceSearch } = useAudioAndVoice();

  const [modules, setModules] = useState<ModuleManifest[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Filters & UI state
  const [browseMode, setBrowseMode] = useState<'trade' | 'need'>(
    searchParams.get('view') === 'need' ? 'need' : 'trade'
  );
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedNeed, setSelectedNeed] = useState<string>('all');
  const [pricingFilter, setPricingFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [sortBy, setSortBy] = useState<'az' | 'za' | 'free_first' | 'paid_first'>('az');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const role = user?.role || 'worker';
  const isOwner = Boolean(user && (role === 'owner' || role === 'platform_admin'));

  const loadData = async () => {
    setLoading(true);
    const modsPromise = getModules();
    const subPromise = workspace ? getSubscription(workspace.company_id) : Promise.resolve(null);
    const [mods, sub] = await Promise.all([modsPromise, subPromise]);
    setModules(mods.filter((m) => m.status === 'published' || m.status === 'coming_soon'));
    setSubscription(sub);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [workspace?.company_id]);

  useEffect(() => {
    const view = searchParams.get('view');
    if (view === 'need' || view === 'trade') setBrowseMode(view);
    const q = searchParams.get('q');
    if (q !== null) setSearchQuery(q);
  }, [searchParams]);

  const handleActivate = async (mod: ModuleManifest) => {
    const isFree = mod.pricing_type === 'free';
    if (isFree) {
      router.push(mod.entryUrl || `/modules/${mod.slug}`);
      return;
    }

    if (!user || !workspace) {
      router.push(`/login?redirect=${encodeURIComponent(`/modules/catalogue/${mod.slug || mod.id}`)}`);
      return;
    }

    if (!isOwner) return;

    const isCovered =
      subscription &&
      (subscription.status === 'active' || subscription.status === 'expiring_soon') &&
      (subscription.planId === 'all_access' || subscription.includedModuleIds.includes(mod.id));

    if (isCovered) {
      setActionLoading(mod.id);
      await activateModule(workspace.company_id, mod.id);
      await loadData();
      setActionLoading(null);
      router.push(mod.entryUrl || `/modules/${mod.slug}`);
    } else {
      router.push(`/billing?plan=single&module=${mod.id}`);
    }
  };

  const getCategoryLabel = (cat: string) => {
    if (cat === 'all') return language === 'fr' ? 'Tous' : 'All';
    const key = `catalogue.cat_${cat}`;
    const translated = t(key);
    if (translated && translated !== key) return translated;
    return cat.charAt(0).toUpperCase() + cat.slice(1);
  };

  const categoriesList = useMemo(() => {
    const cats = new Set<string>();
    modules.forEach((m) => {
      if (m.category) cats.add(m.category);
    });
    return Array.from(cats);
  }, [modules]);

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedNeed !== 'all' ? 1 : 0) +
    (pricingFilter !== 'all' ? 1 : 0) +
    (sortBy !== 'az' ? 1 : 0);

  const filteredModules = useMemo(() => {
    return modules
      .filter((mod) => {
        if (pricingFilter === 'free' && mod.pricing_type !== 'free') return false;
        if (pricingFilter === 'paid' && mod.pricing_type === 'free') return false;
        if (selectedCategory !== 'all' && mod.category !== selectedCategory) return false;

        if (selectedNeed !== 'all') {
          const needObj = NEED_CHIPS.find((n) => n.id === selectedNeed);
          if (needObj?.match) {
            const haystack = `${mod.category} ${mod.slug} ${mod.id} ${
              Array.isArray(mod.keywords) ? mod.keywords.join(' ') : ''
            }`.toLowerCase();
            if (!needObj.match.some((k) => haystack.includes(k))) return false;
          }
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const nameStr = (localize(mod.name, language) || '').toLowerCase();
          const taglineStr = (localize(mod.tagline, language) || '').toLowerCase();
          const descStr = (localize(mod.description, language) || '').toLowerCase();
          const keywords = Array.isArray(mod.keywords) ? mod.keywords : [];
          const matchesKeyword = keywords.some((k) => k.toLowerCase().includes(q));
          const matchesCategory = (mod.category || '').toLowerCase().includes(q);
          if (!nameStr.includes(q) && !taglineStr.includes(q) && !descStr.includes(q) && !matchesKeyword && !matchesCategory) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const nameA = (localize(a.name, language) || a.id).toLowerCase();
        const nameB = (localize(b.name, language) || b.id).toLowerCase();
        if (sortBy === 'az') return nameA.localeCompare(nameB, language === 'fr' ? 'fr' : 'en');
        if (sortBy === 'za') return nameB.localeCompare(nameA, language === 'fr' ? 'fr' : 'en');
        if (sortBy === 'free_first') {
          const aFree = a.pricing_type === 'free' ? 0 : 1;
          const bFree = b.pricing_type === 'free' ? 0 : 1;
          return aFree !== bFree ? aFree - bFree : nameA.localeCompare(nameB);
        }
        if (sortBy === 'paid_first') {
          const aPaid = a.pricing_type === 'free' ? 1 : 0;
          const bPaid = b.pricing_type === 'free' ? 1 : 0;
          return aPaid !== bPaid ? aPaid - bPaid : nameA.localeCompare(nameB);
        }
        return 0;
      });
  }, [modules, pricingFilter, selectedCategory, selectedNeed, searchQuery, sortBy, language]);

  const featuredModules = useMemo(() => filteredModules.slice(0, 3), [filteredModules]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedNeed('all');
    setPricingFilter('all');
    setSortBy('az');
    setSearchQuery('');
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#075065] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[26px] leading-[30px] sm:text-[28px] sm:leading-[36px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'Trouver une application' : 'Find an application'}
          </h1>
          <p className="text-[15px] leading-[22px] text-[#6b6b6b] mt-1">
            {language === 'fr'
              ? 'Des outils organisés par métier et par besoin. Activez-les un par un, selon votre activité.'
              : 'Tools organized by trade and need. Activate only what fits your business.'}
          </p>
        </div>

        {user && (
          <Link href="/modules/my-modules">
            <Button variant="outline" size="sm">
              {t('nav.my_modules')}
            </Button>
          </Link>
        )}
      </div>

      {/* Search Bar */}
      <SearchBar
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onVoiceClick={openVoiceSearch}
        placeholder={
          language === 'fr'
            ? 'Une application, un métier, une profession...'
            : 'An app, a trade, a profession...'
        }
      />

      {/* Mode Tabs + Filters Trigger */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Chip active={browseMode === 'trade'} onClick={() => setBrowseMode('trade')}>
            {language === 'fr' ? 'Par métier' : 'By trade'}
          </Chip>
          <Chip active={browseMode === 'need'} onClick={() => setBrowseMode('need')}>
            {language === 'fr' ? 'Par besoin' : 'By need'}
          </Chip>
        </div>

        <Chip
          onCard={false}
          active={activeFilterCount > 0}
          onClick={() => setFiltersOpen(true)}
          leftIcon={
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
          }
        >
          {activeFilterCount > 0
            ? `${language === 'fr' ? 'Filtres' : 'Filters'} (${activeFilterCount})`
            : language === 'fr'
            ? 'Filtres'
            : 'Filters'}
        </Chip>
      </div>

      {/* Horizontal Category / Need Tiles */}
      {browseMode === 'trade' ? (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          <CategoryTile
            label={language === 'fr' ? 'Tous' : 'All'}
            icon={<img src={getTradeAssetIcon('all')} alt="" className="w-7 h-7 object-contain" aria-hidden="true" />}
            selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
          />
          {categoriesList.map((cat) => (
            <CategoryTile
              key={cat}
              label={getCategoryLabel(cat)}
              icon={<img src={getTradeAssetIcon(cat)} alt="" className="w-7 h-7 object-contain" aria-hidden="true" />}
              selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
            />
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {NEED_CHIPS.map((need) => (
            <CategoryTile
              key={need.id}
              label={language === 'fr' ? need.fr : need.en}
              icon={<img src={getNeedAssetIcon(need.id)} alt="" className="w-7 h-7 object-contain" aria-hidden="true" />}
              selected={selectedNeed === need.id}
              onClick={() => setSelectedNeed(need.id)}
            />
          ))}
        </div>
      )}

      {/* Active filter summary */}
      {activeFilterCount > 0 && (
        <div className="flex items-center justify-between text-sm">
          <span className="font-bold text-[#262626]">
            {filteredModules.length} {language === 'fr' ? 'applications' : 'apps'}
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="font-bold text-[#075065] hover:underline cursor-pointer"
          >
            {language === 'fr' ? 'Effacer les filtres' : 'Clear filters'}
          </button>
        </div>
      )}

      {/* Featured Section ("À la une") */}
      {featuredModules.length > 0 && !searchQuery && (
        <section className="space-y-3">
          <h2 className="text-[19px] leading-[24px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'À la une' : 'Featured'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredModules.map((mod) => {
              const isFree = mod.pricing_type === 'free';
              return (
                <Card
                  key={mod.id}
                  padding="md"
                  hoverEffect
                  className="flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="rounded-[18px] bg-[#075065] text-white p-4 flex items-center justify-between">
                      <img
                        src={getModuleAssetIcon(mod.slug || mod.id, mod.category)}
                        alt=""
                        className="w-12 h-12 rounded-[14px] object-contain"
                        aria-hidden="true"
                      />
                      <Badge variant={isFree ? 'free' : 'included'} size="sm">
                        {isFree
                          ? language === 'fr'
                            ? 'Gratuit'
                            : 'Free'
                          : mod.pricePerMonth
                          ? `${mod.pricePerMonth.amount.toLocaleString()} ${mod.pricePerMonth.currency}`
                          : language === 'fr'
                          ? 'Inclus Flex'
                          : 'Included'}
                      </Badge>
                    </div>
                    <div>
                      <h3 className="text-[17px] font-bold text-[#262626]">
                        {localize(mod.name, language)}
                      </h3>
                      <p className="text-[14px] leading-[20px] text-[#6b6b6b] line-clamp-2 mt-0.5">
                        {localize(mod.tagline, language)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/modules/catalogue/${mod.slug || mod.id}`} className="flex-1">
                      <Button variant="secondary" size="sm" fullWidth>
                        {language === 'fr' ? 'Découvrir' : 'View details'}
                      </Button>
                    </Link>
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={actionLoading === mod.id}
                      onClick={() => handleActivate(mod)}
                    >
                      {isFree
                        ? language === 'fr'
                          ? 'Ouvrir'
                          : 'Open'
                        : language === 'fr'
                        ? 'Activer'
                        : 'Activate'}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Results List */}
      {filteredModules.length === 0 ? (
        <EmptyState
          icon={
            <img
              src="/assets/05-illustrations/etat-vide-applications.svg"
              alt=""
              className="w-[72px] h-[72px] object-contain"
              aria-hidden="true"
            />
          }
          title={language === 'fr' ? 'Aucune application trouvée' : 'No applications found'}
          description={
            language === 'fr'
              ? 'Essayez un autre mot-clé ou réinitialisez vos filtres.'
              : 'Try another search term or reset your filters.'
          }
          actionLabel={language === 'fr' ? 'Réinitialiser' : 'Reset'}
          onAction={resetFilters}
        />
      ) : (
        <section className="space-y-3">
          <h2 className="text-[19px] leading-[24px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'Toutes les applications' : 'All applications'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredModules.map((mod) => {
              const isFree = mod.pricing_type === 'free';
              return (
                <AppRow
                  key={mod.id}
                  title={localize(mod.name, language)}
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
                    ) : mod.pricePerMonth ? (
                      <Badge variant="neutral" size="sm">
                        {mod.pricePerMonth.amount.toLocaleString()} {mod.pricePerMonth.currency}
                      </Badge>
                    ) : (
                      <Badge variant="included" size="sm">
                        {language === 'fr' ? 'Inclus' : 'Included'}
                      </Badge>
                    )
                  }
                  onClick={() => router.push(`/modules/catalogue/${mod.slug || mod.id}`)}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Filters Bottom Sheet */}
      <BottomSheet
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title={language === 'fr' ? 'Filtres' : 'Filters'}
        surface="stone"
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-[14px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Métier' : 'Trade'}
            </p>
            <div className="flex flex-wrap gap-2">
              <Chip active={selectedCategory === 'all'} onClick={() => setSelectedCategory('all')}>
                {language === 'fr' ? 'Tous les métiers' : 'All trades'}
              </Chip>
              {categoriesList.map((cat) => (
                <Chip
                  key={cat}
                  active={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {getCategoryLabel(cat)}
                </Chip>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[14px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Besoin' : 'Need'}
            </p>
            <div className="flex flex-wrap gap-2">
              {NEED_CHIPS.map((n) => (
                <Chip
                  key={n.id}
                  active={selectedNeed === n.id}
                  onClick={() => setSelectedNeed(n.id)}
                >
                  {language === 'fr' ? n.fr : n.en}
                </Chip>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[14px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Prix' : 'Price'}
            </p>
            <div className="flex flex-wrap gap-2">
              <Chip active={pricingFilter === 'all'} onClick={() => setPricingFilter('all')}>
                {language === 'fr' ? 'Tout' : 'All'}
              </Chip>
              <Chip active={pricingFilter === 'free'} onClick={() => setPricingFilter('free')}>
                {language === 'fr' ? 'Gratuit' : 'Free'}
              </Chip>
              <Chip active={pricingFilter === 'paid'} onClick={() => setPricingFilter('paid')}>
                {language === 'fr' ? 'Payant' : 'Paid'}
              </Chip>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[14px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Trier' : 'Sort'}
            </p>
            <div className="flex flex-wrap gap-2">
              <Chip active={sortBy === 'az'} onClick={() => setSortBy('az')}>
                A-Z
              </Chip>
              <Chip active={sortBy === 'za'} onClick={() => setSortBy('za')}>
                Z-A
              </Chip>
              <Chip active={sortBy === 'free_first'} onClick={() => setSortBy('free_first')}>
                {language === 'fr' ? 'Gratuit d’abord' : 'Free first'}
              </Chip>
              <Chip active={sortBy === 'paid_first'} onClick={() => setSortBy('paid_first')}>
                {language === 'fr' ? 'Payant d’abord' : 'Paid first'}
              </Chip>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button variant="outline" onClick={resetFilters}>
              {language === 'fr' ? 'Réinitialiser' : 'Reset'}
            </Button>
            <Button variant="primary" onClick={() => setFiltersOpen(false)}>
              {language === 'fr'
                ? `Voir ${filteredModules.length} résultats`
                : `See ${filteredModules.length} results`}
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}

export default function ModuleCataloguePage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-[#6b6b6b]">Loading...</div>}>
      <CatalogueContent />
    </Suspense>
  );
}
