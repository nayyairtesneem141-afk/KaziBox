'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Badge,
  BottomSheet,
  Button,
  Card,
  Chip,
  ChoiceRow,
  EmptyState,
  Input,
  SearchBar,
  Select,
} from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';
import { useSession } from '@/lib/useSession';
import {
  BusinessDirectoryEntry,
  DirectoryCategory,
  DIRECTORY_CATEGORIES,
  DIRECTORY_COUNTRIES,
  resolveLocalizedString,
} from '@/lib/directory';
import { getTradeAssetIcon } from '@/lib/assets';
import { useAudioAndVoice } from '../../components/AudioAndVoiceProvider';

export default function DirectoryCataloguePage() {
  const router = useRouter();
  const { language } = useTranslation();
  const { user, workspace } = useSession();
  const { openVoiceSearch } = useAudioAndVoice();

  const [entries, setEntries] = useState<BusinessDirectoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & View
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DirectoryCategory | 'all'>('all');
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  // Sheets
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [tradeSheetOpen, setTradeSheetOpen] = useState(false);
  const [citySheetOpen, setCitySheetOpen] = useState(false);
  const [callEntry, setCallEntry] = useState<BusinessDirectoryEntry | null>(null);
  const [waEntry, setWaEntry] = useState<BusinessDirectoryEntry | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Create / Register Business Page Modal
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalFeedback, setModalFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'services' as DirectoryCategory,
    country: 'CD',
    city: 'Kinshasa',
    address: '',
    phone: '',
    email: '',
    website: '',
    taglineFr: '',
    taglineEn: '',
    descriptionFr: '',
    descriptionEn: '',
    openingHours: 'Lun - Sam : 8h - 18h',
  });

  const isOwnerOrManager =
    user?.role === 'owner' || user?.role === 'manager' || user?.role === 'platform_admin';

  const fetchEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/directory');
      const data = await res.json();
      if (data.success && Array.isArray(data.entries)) {
        setEntries(data.entries);
      } else {
        setError(data.message || 'Impossible de charger l’annuaire.');
      }
    } catch {
      setError('Erreur de connexion au serveur.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const availableCities = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.city) set.add(e.city);
    });
    return Array.from(set).sort();
  }, [entries]);

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (selectedCountry !== 'all' && e.country !== selectedCountry) return false;
      if (selectedCategory !== 'all' && e.category !== selectedCategory) return false;
      if (selectedCity !== 'all' && e.city.toLowerCase() !== selectedCity.toLowerCase()) return false;
      if (verifiedOnly && !e.isVerified) return false;

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const nameMatch = e.name.toLowerCase().includes(q);
        const cityMatch = e.city.toLowerCase().includes(q);
        const tag = resolveLocalizedString(e.tagline, language).toLowerCase();
        const desc = resolveLocalizedString(e.description, language).toLowerCase();
        if (!nameMatch && !cityMatch && !tag.includes(q) && !desc.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [entries, selectedCountry, selectedCategory, selectedCity, verifiedOnly, searchTerm, language]);

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedCity !== 'all' ? 1 : 0) +
    (selectedCountry !== 'all' ? 1 : 0) +
    (verifiedOnly ? 1 : 0);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedCity('all');
    setSelectedCountry('all');
    setVerifiedOnly(false);
    setSearchTerm('');
  };

  const myCompanyEntry = useMemo(() => {
    const targetComp = workspace?.company_id || workspace?.id;
    if (!targetComp) return null;
    return entries.find((e) => e.companyId === targetComp);
  }, [entries, workspace]);

  const handleOpenCreate = () => {
    if (!user) {
      router.push('/login?redirect=/directory');
      return;
    }
    setModalFeedback(null);
    setShowRegisterModal(true);
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalFeedback(null);

    try {
      const payload = {
        name: formData.name,
        category: formData.category,
        country: formData.country,
        city: formData.city,
        address: formData.address,
        phone: formData.phone,
        email: formData.email,
        website: formData.website || undefined,
        tagline: {
          fr: formData.taglineFr || formData.name,
          en: formData.taglineEn || formData.taglineFr || formData.name,
        },
        description: {
          fr: formData.descriptionFr || formData.taglineFr || formData.name,
          en: formData.descriptionEn || formData.descriptionFr || formData.taglineFr || formData.name,
        },
        openingHours: formData.openingHours,
      };

      const res = await fetch('/api/v1/directory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setModalFeedback({
          type: 'success',
          message:
            language === 'fr'
              ? 'Votre fiche professionnelle a été enregistrée.'
              : 'Your business listing has been saved.',
        });
        await fetchEntries();
        setTimeout(() => setShowRegisterModal(false), 1000);
      } else {
        setModalFeedback({
          type: 'error',
          message: data.message || 'Impossible de soumettre la fiche.',
        });
      }
    } catch {
      setModalFeedback({ type: 'error', message: 'Erreur réseau lors de la soumission.' });
    } finally {
      setSubmitting(false);
    }
  };

  const copyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[26px] leading-[30px] sm:text-[28px] sm:leading-[36px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'Annuaire des entreprises' : 'Business Directory'}
          </h1>
          <p className="text-[15px] leading-[22px] text-[#6b6b6b] mt-1">
            {language === 'fr'
              ? 'Trouvez rapidement un professionnel ou un service près de vous.'
              : 'Quickly find a professional or local service near you.'}
          </p>
        </div>

        {(isOwnerOrManager || !user) && !myCompanyEntry && (
          <Button variant="primary" size="sm" onClick={handleOpenCreate}>
            {language === 'fr' ? 'Créer ma page gratuitement' : 'Create my free page'}
          </Button>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="space-y-3">
        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onVoiceClick={openVoiceSearch}
          placeholder={
            language === 'fr'
              ? 'Nom, métier, commune...'
              : 'Name, trade, city...'
          }
        />

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <Chip active={activeFilterCount > 0} onClick={() => setFiltersOpen(true)}>
              {activeFilterCount > 0
                ? `${language === 'fr' ? 'Filtres' : 'Filters'} (${activeFilterCount})`
                : language === 'fr'
                ? 'Filtres'
                : 'Filters'}
            </Chip>
            <Chip active={selectedCategory !== 'all'} onClick={() => setTradeSheetOpen(true)}>
              {selectedCategory === 'all'
                ? language === 'fr'
                  ? 'Métier'
                  : 'Trade'
                : resolveLocalizedString(
                    DIRECTORY_CATEGORIES.find((c) => c.id === selectedCategory)?.label,
                    language
                  )}
            </Chip>
            <Chip active={selectedCity !== 'all'} onClick={() => setCitySheetOpen(true)}>
              {selectedCity === 'all' ? (language === 'fr' ? 'Ville' : 'City') : selectedCity}
            </Chip>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-bold text-[#075065] hover:underline px-2 cursor-pointer"
              >
                {language === 'fr' ? 'Réinitialiser' : 'Reset'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Chip active={viewMode === 'list'} onClick={() => setViewMode('list')}>
              {language === 'fr' ? 'Liste' : 'List'}
            </Chip>
            <Chip active={viewMode === 'map'} onClick={() => setViewMode('map')}>
              {language === 'fr' ? 'Carte' : 'Map'}
            </Chip>
          </div>
        </div>
      </div>

      {/* Emergency Banner (Urgences et secours) */}
      <div className="rounded-[24px] bg-white border border-[rgba(38,38,38,0.08)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-full bg-[#fbe6ee] text-[#b42318] flex items-center justify-center shrink-0 font-extrabold">
            !
          </span>
          <div>
            <p className="text-[15px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Urgences et secours' : 'Emergency services'}
            </p>
            <p className="text-[13px] text-[#6b6b6b]">
              {language === 'fr'
                ? 'En cas d’urgence immédiate, contactez les services officiels.'
                : 'In an immediate emergency, contact official services.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="tel:112">
            <Badge variant="neutral">Police • 112</Badge>
          </a>
          <a href="tel:118">
            <Badge variant="neutral">SAMU • 118</Badge>
          </a>
          <a href="tel:118">
            <Badge variant="neutral">Pompiers • 118</Badge>
          </a>
        </div>
      </div>

      {/* Results Count */}
      <p className="text-[14px] font-bold text-[#262626]">
        {filteredEntries.length}{' '}
        {language === 'fr' ? 'entreprises trouvées' : 'businesses found'}
      </p>

      {/* Main Content */}
      {loading ? (
        <div className="py-12 text-center text-[#6b6b6b] font-semibold">
          {language === 'fr' ? 'Chargement de l’annuaire...' : 'Loading directory...'}
        </div>
      ) : error ? (
        <EmptyState
          title={language === 'fr' ? 'Erreur de chargement' : 'Loading error'}
          description={error}
          actionLabel={language === 'fr' ? 'Réessayer' : 'Retry'}
          onAction={fetchEntries}
        />
      ) : filteredEntries.length === 0 ? (
        <EmptyState
          icon={
            <img
              src="/assets/05-illustrations/etat-vide-entreprises.svg"
              alt=""
              className="w-[72px] h-[72px] object-contain"
              aria-hidden="true"
            />
          }
          title={language === 'fr' ? 'Aucune entreprise trouvée' : 'No business found'}
          description={
            language === 'fr'
              ? 'Essayez un autre mot ou retirez un filtre.'
              : 'Try another search term or clear filters.'
          }
          actionLabel={language === 'fr' ? 'Réinitialiser' : 'Reset'}
          onAction={resetFilters}
        />
      ) : viewMode === 'map' ? (
        <Card padding="lg" className="space-y-4">
          <div className="rounded-[24px] bg-[#e8f5e6] border border-[rgba(38,38,38,0.08)] p-4 sm:p-6 text-center space-y-3">
            <img
              src="/assets/05-illustrations/carte-de-kinshasa.svg"
              alt={language === 'fr' ? 'Carte indicative de Kinshasa' : 'Indicative map'}
              className="w-full max-h-[260px] object-contain mx-auto rounded-[18px]"
            />
            <p className="text-[17px] font-extrabold text-[#075065]">
              {language === 'fr' ? 'Carte indicative des entreprises' : 'Indicative Business Map'}
            </p>
            <p className="text-[14px] text-[#6b6b6b]">
              {language === 'fr'
                ? 'Cliquez sur une entreprise ci-dessous pour ouvrir son itinéraire GPS.'
                : 'Select a business below to open its GPS directions.'}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredEntries.map((entry) => (
              <div
                key={entry.id}
                className="p-4 rounded-[24px] bg-[#f5f5f3] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#262626] truncate">{entry.name}</p>
                  <p className="text-xs text-[#6b6b6b] truncate">
                    {entry.address ? `${entry.address}, ` : ''}
                    {entry.city}
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${entry.name} ${entry.address || ''} ${entry.city}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary" size="sm">
                    {language === 'fr' ? 'Itinéraire' : 'Directions'}
                  </Button>
                </a>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEntries.map((entry) => {
            const cat = DIRECTORY_CATEGORIES.find((c) => c.id === entry.category);
            return (
              <Card key={entry.id} padding="md" className="flex flex-col justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-[18px] bg-[#e8f5e6] text-[#075065] flex items-center justify-center shrink-0">
                    <img
                      src={getTradeAssetIcon(cat?.id || entry.category)}
                      alt=""
                      className="w-7 h-7 object-contain"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/directory/${entry.slug}`}
                        className="text-[17px] font-bold text-[#262626] hover:text-[#075065] truncate"
                      >
                        {entry.name}
                      </Link>
                      {entry.isVerified && (
                        <Badge variant="included" size="sm">
                          {language === 'fr' ? 'Identité vérifiée' : 'Verified'}
                        </Badge>
                      )}
                    </div>
                    <p className="text-[13px] font-medium text-[#6b6b6b] mt-0.5">
                      {resolveLocalizedString(cat?.label, language)} • {entry.city}
                    </p>
                    <p className="text-[14px] text-[#262626] line-clamp-2 mt-1.5">
                      {resolveLocalizedString(entry.tagline, language)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[rgba(38,38,38,0.08)]">
                  <Link href={`/directory/${entry.slug}`}>
                    <Button variant="secondary" size="sm" fullWidth>
                      {language === 'fr' ? 'Voir' : 'View'}
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!entry.phone}
                    onClick={() => setCallEntry(entry)}
                  >
                    {language === 'fr' ? 'Appeler' : 'Call'}
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!entry.phone}
                    onClick={() => setWaEntry(entry)}
                  >
                    WhatsApp
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Bottom CTA for Businesses */}
      {!myCompanyEntry && (
        <Card padding="lg" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-[19px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Vous avez une activité ?' : 'Do you run a business?'}
            </h3>
            <p className="text-[14px] text-[#6b6b6b] mt-0.5">
              {language === 'fr'
                ? 'Créez gratuitement votre page et apparaissez dans l’annuaire.'
                : 'Create your free business page and get listed in the directory.'}
            </p>
          </div>
          <Button variant="primary" size="md" onClick={handleOpenCreate}>
            {language === 'fr' ? 'Créer ma page gratuitement' : 'Create my free page'}
          </Button>
        </Card>
      )}

      {/* Trade Sheet */}
      <BottomSheet
        isOpen={tradeSheetOpen}
        onClose={() => setTradeSheetOpen(false)}
        title={language === 'fr' ? 'Métier' : 'Trade'}
        surface="stone"
      >
        <div className="space-y-2.5">
          <ChoiceRow
            title={language === 'fr' ? 'Tous les métiers' : 'All trades'}
            selected={selectedCategory === 'all'}
            onClick={() => {
              setSelectedCategory('all');
              setTradeSheetOpen(false);
            }}
          />
          {DIRECTORY_CATEGORIES.map((cat) => (
            <ChoiceRow
              key={cat.id}
              title={resolveLocalizedString(cat.label, language)}
              icon={<span>{cat.icon}</span>}
              selected={selectedCategory === cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setTradeSheetOpen(false);
              }}
            />
          ))}
        </div>
      </BottomSheet>

      {/* City Sheet */}
      <BottomSheet
        isOpen={citySheetOpen}
        onClose={() => setCitySheetOpen(false)}
        title={language === 'fr' ? 'Ville ou commune' : 'City or district'}
        surface="stone"
      >
        <div className="space-y-2.5">
          <ChoiceRow
            title={language === 'fr' ? 'Toute la ville' : 'All cities'}
            selected={selectedCity === 'all'}
            onClick={() => {
              setSelectedCity('all');
              setCitySheetOpen(false);
            }}
          />
          {availableCities.map((city) => (
            <ChoiceRow
              key={city}
              title={city}
              selected={selectedCity === city}
              onClick={() => {
                setSelectedCity(city);
                setCitySheetOpen(false);
              }}
            />
          ))}
        </div>
      </BottomSheet>

      {/* Filters Sheet */}
      <BottomSheet
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title={language === 'fr' ? 'Filtres' : 'Filters'}
        surface="stone"
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between p-4 rounded-[24px] bg-white">
            <span className="text-[15px] font-bold text-[#262626]">
              {language === 'fr' ? 'Identité vérifiée uniquement' : 'Verified only'}
            </span>
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="w-5 h-5 accent-[#075065]"
            />
          </div>

          <div className="space-y-2">
            <p className="text-[14px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Pays' : 'Country'}
            </p>
            <div className="flex flex-wrap gap-2">
              <Chip active={selectedCountry === 'all'} onClick={() => setSelectedCountry('all')}>
                {language === 'fr' ? 'Tous' : 'All'}
              </Chip>
              {DIRECTORY_COUNTRIES.map((c) => (
                <Chip
                  key={c.code}
                  active={selectedCountry === c.code}
                  onClick={() => setSelectedCountry(c.code)}
                >
                  {c.flag} {resolveLocalizedString(c.name, language)}
                </Chip>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button variant="outline" onClick={resetFilters}>
              {language === 'fr' ? 'Réinitialiser' : 'Reset'}
            </Button>
            <Button variant="primary" onClick={() => setFiltersOpen(false)}>
              {language === 'fr'
                ? `Voir ${filteredEntries.length} résultats`
                : `See ${filteredEntries.length} results`}
            </Button>
          </div>
        </div>
      </BottomSheet>

      {/* Call Sheet */}
      <BottomSheet
        isOpen={Boolean(callEntry)}
        onClose={() => setCallEntry(null)}
        title={language === 'fr' ? 'Appeler' : 'Call'}
      >
        {callEntry && (
          <div className="space-y-4">
            <p className="text-[15px] font-bold text-[#6b6b6b]">{callEntry.name}</p>
            <div className="p-4 rounded-[24px] bg-[#f5f5f3] flex items-center justify-between gap-3">
              <span className="text-[20px] font-extrabold text-[#262626]">{callEntry.phone}</span>
              <Button variant="secondary" size="sm" onClick={() => copyPhone(callEntry.phone || '')}>
                {copiedPhone ? '✓' : language === 'fr' ? 'Copier' : 'Copy'}
              </Button>
            </div>
            <a href={`tel:${callEntry.phone}`} className="block">
              <Button variant="primary" fullWidth>
                {language === 'fr' ? 'Appeler maintenant' : 'Call now'}
              </Button>
            </a>
          </div>
        )}
      </BottomSheet>

      {/* WhatsApp Sheet */}
      <BottomSheet
        isOpen={Boolean(waEntry)}
        onClose={() => setWaEntry(null)}
        title="WhatsApp"
      >
        {waEntry && (
          <div className="space-y-4">
            <p className="text-[15px] font-bold text-[#6b6b6b]">{waEntry.name}</p>
            <div className="p-4 rounded-[24px] bg-[#f5f5f3] flex items-center justify-between gap-3">
              <span className="text-[20px] font-extrabold text-[#262626]">{waEntry.phone}</span>
              <Button variant="secondary" size="sm" onClick={() => copyPhone(waEntry.phone || '')}>
                {copiedPhone ? '✓' : language === 'fr' ? 'Copier' : 'Copy'}
              </Button>
            </div>
            <a
              href={`https://wa.me/${(waEntry.phone || '').replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button variant="primary" fullWidth>
                {language === 'fr' ? 'Ouvrir WhatsApp' : 'Open WhatsApp'}
              </Button>
            </a>
          </div>
        )}
      </BottomSheet>

      {/* Create Business Page Modal with Live Preview */}
      <BottomSheet
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        title={language === 'fr' ? 'Créer ma page professionnelle gratuite' : 'Create my free business page'}
        surface="stone"
        className="sm:max-w-2xl"
      >
        <form onSubmit={handleSubmitRegistration} className="space-y-4">
          {modalFeedback && (
            <div
              className={`p-3 rounded-[18px] text-sm font-bold ${
                modalFeedback.type === 'success'
                  ? 'bg-[#e8f5e6] text-[#075065]'
                  : 'bg-[#fbe6ee] text-[#b42318]'
              }`}
            >
              {modalFeedback.message}
            </div>
          )}

          {/* Live Preview Card */}
          <div className="p-4 rounded-[24px] bg-[#075065] text-white space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#b7e94b]">
              {language === 'fr' ? 'Aperçu en direct' : 'Live preview'}
            </p>
            <p className="text-[18px] font-extrabold">
              {formData.name || (language === 'fr' ? 'Nom de l’entreprise' : 'Business name')}
            </p>
            <p className="text-xs text-[#e6f4f5]">
              {resolveLocalizedString(
                DIRECTORY_CATEGORIES.find((c) => c.id === formData.category)?.label,
                language
              )}{' '}
              • {formData.city || 'Ville'} • {formData.openingHours}
            </p>
          </div>

          <Input
            label={language === 'fr' ? 'Nom affiché' : 'Display name'}
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Ex. Boutique Mama Kito"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label={language === 'fr' ? 'Catégorie' : 'Category'}
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value as DirectoryCategory })
              }
              options={DIRECTORY_CATEGORIES.map((c) => ({
                value: c.id,
                label: resolveLocalizedString(c.label, language),
              }))}
            />
            <Select
              label={language === 'fr' ? 'Pays' : 'Country'}
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              options={DIRECTORY_COUNTRIES.map((c) => ({
                value: c.code,
                label: `${c.flag} ${resolveLocalizedString(c.name, language)}`,
              }))}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label={language === 'fr' ? 'Ville / Commune' : 'City'}
              required
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
            <Input
              label={language === 'fr' ? 'Téléphone' : 'Phone'}
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+243 ..."
            />
          </div>
          <Input
            label={language === 'fr' ? 'Adresse / Quartier' : 'Address'}
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          />
          <Input
            label={language === 'fr' ? 'Horaires' : 'Opening hours'}
            value={formData.openingHours}
            onChange={(e) => setFormData({ ...formData, openingHours: e.target.value })}
          />
          <Input
            label={language === 'fr' ? 'Courte description' : 'Short tagline'}
            value={formData.taglineFr}
            onChange={(e) => setFormData({ ...formData, taglineFr: e.target.value })}
          />
          <Button type="submit" variant="primary" fullWidth isLoading={submitting}>
            {language === 'fr' ? 'Publier ma page gratuitement' : 'Publish my free page'}
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
}
