'use client';

import React, { useEffect, useMemo, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppRow, Badge, Button, Chip, EmptyState, SearchBar } from '@kazibox/ui';
import { useTranslation, localize } from '@/lib/i18n';
import { getModules } from '@/lib/modules';
import { BusinessDirectoryEntry, resolveLocalizedString } from '@/lib/directory';
import { ModuleManifest } from '@kazibox/sdk';
import { getModuleAssetIcon, getTradeAssetIcon } from '@/lib/assets';
import { useAudioAndVoice } from '../components/AudioAndVoiceProvider';

type SearchTab = 'all' | 'apps' | 'businesses' | 'tools';

const FREE_TOOLS_INDEX = [
  { id: 'tool-margin-calculator', nameFr: 'Calculateur de bénéfice', nameEn: 'Profit Calculator', href: '/modules/tool-margin-calculator', categoryFr: 'Argent', categoryEn: 'Money' },
  { id: 'tool-invoice', nameFr: 'Facture simple', nameEn: 'Simple Invoice', href: '/tools/invoice', categoryFr: 'Documents', categoryEn: 'Documents' },
  { id: 'tool-quote', nameFr: 'Devis rapide', nameEn: 'Quick Quote', href: '/tools/quote', categoryFr: 'Documents', categoryEn: 'Documents' },
  { id: 'tool-receipt', nameFr: 'Reçu de paiement', nameEn: 'Payment Receipt', href: '/tools/receipt', categoryFr: 'Argent', categoryEn: 'Money' },
  { id: 'tool-business-card', nameFr: 'Carte de visite', nameEn: 'Business Card', href: '/tools/business-card', categoryFr: 'Communication', categoryEn: 'Communication' },
  { id: 'tool-currency', nameFr: 'Convertisseur de devises', nameEn: 'Currency Converter', href: '/tools/converter', categoryFr: 'Argent', categoryEn: 'Money' },
  { id: 'tool-qr-code', nameFr: 'Générateur QR Code', nameEn: 'QR Code Generator', href: '/modules/tool-qr-code', categoryFr: 'Communication', categoryEn: 'Communication' },
  { id: 'tool-image-compressor', nameFr: 'Compresseur Photo', nameEn: 'Image Compressor', href: '/modules/tool-image-compressor', categoryFr: 'Documents', categoryEn: 'Documents' },
  { id: 'tool-img-to-pdf', nameFr: 'Convertisseur JPG → PDF', nameEn: 'JPG to PDF', href: '/modules/tool-img-to-pdf', categoryFr: 'Documents', categoryEn: 'Documents' },
];

function GlobalSearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language } = useTranslation();
  const { openVoiceSearch } = useAudioAndVoice();

  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const [activeTab, setActiveTab] = useState<SearchTab>('all');
  const [modules, setModules] = useState<ModuleManifest[]>([]);
  const [businesses, setBusinesses] = useState<BusinessDirectoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const [mods, dirRes] = await Promise.all([
        getModules(),
        fetch('/api/v1/directory').then((r) => r.json()).catch(() => ({ entries: [] })),
      ]);
      if (!active) return;
      setModules(mods.filter((m) => m.status === 'published'));
      setBusinesses(Array.isArray(dirRes?.entries) ? dirRes.entries : []);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const q = query.trim().toLowerCase();

  const matchedApps = useMemo(() => {
    if (!q) return modules.slice(0, 6);
    return modules.filter((m) => {
      const name = (localize(m.name, language) || '').toLowerCase();
      const tagline = (localize(m.tagline, language) || '').toLowerCase();
      const cat = (m.category || '').toLowerCase();
      const kw = Array.isArray(m.keywords) ? m.keywords.join(' ').toLowerCase() : '';
      return name.includes(q) || tagline.includes(q) || cat.includes(q) || kw.includes(q);
    });
  }, [modules, q, language]);

  const matchedBusinesses = useMemo(() => {
    if (!q) return businesses.slice(0, 6);
    return businesses.filter((b) => {
      const tag = resolveLocalizedString(b.tagline, language).toLowerCase();
      return (
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        tag.includes(q)
      );
    });
  }, [businesses, q, language]);

  const matchedTools = useMemo(() => {
    if (!q) return FREE_TOOLS_INDEX.slice(0, 4);
    return FREE_TOOLS_INDEX.filter(
      (t) =>
        t.nameFr.toLowerCase().includes(q) ||
        t.nameEn.toLowerCase().includes(q) ||
        t.categoryFr.toLowerCase().includes(q) ||
        t.categoryEn.toLowerCase().includes(q)
    );
  }, [q]);

  const totalCount = matchedApps.length + matchedBusinesses.length + matchedTools.length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-[26px] leading-[30px] font-extrabold text-[#262626]">
          {q
            ? language === 'fr'
              ? `Résultats pour « ${query} »`
              : `Results for "${query}"`
            : language === 'fr'
            ? 'Rechercher sur KaziBox'
            : 'Search KaziBox'}
        </h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.replace(`/search?q=${encodeURIComponent(query.trim())}`);
        }}
      >
        <SearchBar
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onVoiceClick={openVoiceSearch}
          placeholder={
            language === 'fr'
              ? 'Une application, un métier, une entreprise...'
              : 'An app, a trade, a business...'
          }
        />
      </form>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <Chip active={activeTab === 'all'} onClick={() => setActiveTab('all')}>
          {language === 'fr' ? `Tout (${totalCount})` : `All (${totalCount})`}
        </Chip>
        <Chip active={activeTab === 'apps'} onClick={() => setActiveTab('apps')}>
          {language === 'fr' ? `Applications (${matchedApps.length})` : `Apps (${matchedApps.length})`}
        </Chip>
        <Chip active={activeTab === 'businesses'} onClick={() => setActiveTab('businesses')}>
          {language === 'fr' ? `Entreprises (${matchedBusinesses.length})` : `Businesses (${matchedBusinesses.length})`}
        </Chip>
        <Chip active={activeTab === 'tools'} onClick={() => setActiveTab('tools')}>
          {language === 'fr' ? `Outils gratuits (${matchedTools.length})` : `Free tools (${matchedTools.length})`}
        </Chip>
      </div>

      {loading ? (
        <div className="py-12 text-center text-[#6b6b6b] font-semibold">
          {language === 'fr' ? 'Recherche en cours...' : 'Searching...'}
        </div>
      ) : totalCount === 0 ? (
        <EmptyState
          icon={
            <img
              src="/assets/05-illustrations/etat-vide-applications.svg"
              alt=""
              className="w-[72px] h-[72px] object-contain"
              aria-hidden="true"
            />
          }
          title={
            language === 'fr'
              ? 'Vous n’avez pas trouvé ce que vous cherchez ?'
              : 'Didn’t find what you were looking for?'
          }
          description={
            language === 'fr'
              ? 'Essayez un autre mot-clé ou contactez notre équipe d’assistance.'
              : 'Try another keyword or reach out to our support team.'
          }
          actionLabel={language === 'fr' ? 'Demander de l’aide' : 'Ask for help'}
          onAction={() => router.push('/help')}
        />
      ) : (
        <div className="space-y-6">
          {(activeTab === 'all' || activeTab === 'apps') && matchedApps.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-[19px] leading-[24px] font-extrabold text-[#262626]">
                {language === 'fr' ? 'Applications' : 'Applications'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {matchedApps.map((mod) => (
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
                      mod.pricing_type === 'free' ? (
                        <Badge variant="free" size="sm">
                          {language === 'fr' ? 'Gratuit' : 'Free'}
                        </Badge>
                      ) : (
                        <Badge variant="included" size="sm">
                          {language === 'fr' ? 'Inclus Flex' : 'Included'}
                        </Badge>
                      )
                    }
                    onClick={() => router.push(`/modules/catalogue/${mod.slug || mod.id}`)}
                  />
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'businesses') && matchedBusinesses.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-[19px] leading-[24px] font-extrabold text-[#262626]">
                {language === 'fr' ? 'Entreprises' : 'Businesses'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {matchedBusinesses.map((b) => (
                  <AppRow
                    key={b.id}
                    title={b.name}
                    subtitle={`${b.city} • ${resolveLocalizedString(b.tagline, language)}`}
                    icon={
                      <img
                        src={getTradeAssetIcon(b.category)}
                        alt=""
                        className="w-7 h-7 object-contain"
                        aria-hidden="true"
                      />
                    }
                    onClick={() => router.push(`/directory/${b.slug}`)}
                  />
                ))}
              </div>
            </section>
          )}

          {(activeTab === 'all' || activeTab === 'tools') && matchedTools.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-[19px] leading-[24px] font-extrabold text-[#262626]">
                {language === 'fr' ? 'Outils gratuits' : 'Free tools'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {matchedTools.map((tool) => (
                  <AppRow
                    key={tool.id}
                    title={language === 'fr' ? tool.nameFr : tool.nameEn}
                    subtitle={language === 'fr' ? tool.categoryFr : tool.categoryEn}
                    icon={
                      <img
                        src="/assets/06-icones-interface/calculatrice.svg"
                        alt=""
                        className="w-6 h-6 object-contain"
                        aria-hidden="true"
                      />
                    }
                    badge={
                      <Badge variant="free" size="sm">
                        {language === 'fr' ? 'Gratuit' : 'Free'}
                      </Badge>
                    }
                    onClick={() => router.push(tool.href)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function GlobalSearchPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-[#6b6b6b]">Loading...</div>}>
      <GlobalSearchContent />
    </Suspense>
  );
}
