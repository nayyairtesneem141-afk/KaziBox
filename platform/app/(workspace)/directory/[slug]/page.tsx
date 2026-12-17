'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Badge, Button, Card } from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';
import { useSession } from '@/lib/useSession';
import {
  BusinessDirectoryEntry,
  DIRECTORY_CATEGORIES,
  DIRECTORY_COUNTRIES,
  resolveLocalizedString,
} from '@/lib/directory';
import { getTradeAssetIcon } from '@/lib/assets';

export default function DirectoryDetailPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const { language } = useTranslation();
  const { workspace } = useSession();

  const [entry, setEntry] = useState<BusinessDirectoryEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    const fetchEntry = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/v1/directory/${encodeURIComponent(slug)}`);
        const data = await res.json();
        if (data.success && data.entry) {
          setEntry(data.entry);
        } else {
          setError(data.message || 'Fiche entreprise introuvable.');
        }
      } catch {
        setError('Erreur de chargement.');
      } finally {
        setLoading(false);
      }
    };

    fetchEntry();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#075065] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !entry) {
    return (
      <div className="max-w-lg mx-auto my-12">
        <Card padding="lg" className="text-center space-y-4">
          <h1 className="text-xl font-extrabold text-[#262626]">
            {language === 'fr' ? 'Fiche non disponible' : 'Listing unavailable'}
          </h1>
          <p className="text-sm text-[#6b6b6b]">
            {error || 'Cette fiche entreprise n’existe pas ou n’a pas encore été publiée.'}
          </p>
          <Link href="/directory">
            <Button variant="outline">
              &larr; {language === 'fr' ? 'Retour à l’annuaire' : 'Back to directory'}
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const countryInfo = DIRECTORY_COUNTRIES.find((c) => c.code === entry.country);
  const catInfo = DIRECTORY_CATEGORIES.find((c) => c.id === entry.category);
  const isOwner = Boolean(workspace && entry.companyId === (workspace.company_id || workspace.id));

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: entry.name, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-sm text-[#6b6b6b] font-semibold">
          <Link href="/directory" className="hover:text-[#075065]">
            {language === 'fr' ? 'Annuaire' : 'Directory'}
          </Link>
          <span>&rsaquo;</span>
          <span className="text-[#262626] font-bold">{entry.name}</span>
        </div>
        {isOwner && (
          <Badge variant="included" size="sm">
            {language === 'fr' ? 'Aperçu page publique' : 'Public page preview'}
          </Badge>
        )}
      </div>

      {/* Cover Banner */}
      <div className="relative h-52 sm:h-64 rounded-[28px] bg-[#075065] overflow-hidden shadow-[0_8px_24px_0_rgba(8,46,38,0.16)] flex items-end p-6">
        <img
          src={entry.coverImageUrl || '/assets/05-illustrations/couverture-page-pro.svg'}
          alt={entry.name}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 flex items-center gap-4 text-white">
          <div className="w-16 h-16 rounded-[18px] bg-white text-[#075065] flex items-center justify-center shrink-0">
            <img
              src={getTradeAssetIcon(catInfo?.id || entry.category)}
              alt=""
              className="w-9 h-9 object-contain"
              aria-hidden="true"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-[26px] leading-[32px] font-extrabold text-white">{entry.name}</h1>
              {entry.isVerified && (
                <Badge variant="free" size="sm">
                  {language === 'fr' ? 'Vérifié' : 'Verified'}
                </Badge>
              )}
            </div>
            <p className="text-sm text-[#e6f4f5] mt-0.5">
              {resolveLocalizedString(catInfo?.label, language)} • {entry.city}
              {countryInfo ? `, ${resolveLocalizedString(countryInfo.name, language)}` : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card padding="lg" className="space-y-3">
            <h2 className="text-[19px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'À propos' : 'About'}
            </h2>
            <p className="text-[15px] leading-[23px] text-[#262626]">
              {resolveLocalizedString(entry.description, language) ||
                resolveLocalizedString(entry.tagline, language)}
            </p>
          </Card>

          <Card padding="lg" className="space-y-3">
            <h2 className="text-[19px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Adresse & Itinéraire' : 'Address & Directions'}
            </h2>
            <p className="text-[15px] text-[#6b6b6b]">
              {entry.address ? `${entry.address}, ` : ''}
              {entry.city}
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${entry.name} ${entry.address || ''} ${entry.city}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="secondary" size="sm">
                🗺️ {language === 'fr' ? 'Itinéraire' : 'Directions'}
              </Button>
            </a>
          </Card>
        </div>

        {/* Contact Card */}
        <div className="space-y-4">
          <Card padding="lg" className="space-y-4">
            <h2 className="text-[19px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Contact' : 'Contact'}
            </h2>

            {entry.phone && (
              <div className="space-y-2.5">
                <a
                  href={`https://wa.me/${entry.phone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button variant="primary" fullWidth>
                    WhatsApp
                  </Button>
                </a>
                <a href={`tel:${entry.phone}`} className="block">
                  <Button variant="outline" fullWidth>
                    {language === 'fr' ? 'Appeler' : 'Call'} ({entry.phone})
                  </Button>
                </a>
              </div>
            )}

            <Button variant="secondary" fullWidth onClick={handleShare}>
              {copiedShare
                ? language === 'fr'
                  ? 'Lien copié ✓'
                  : 'Link copied ✓'
                : language === 'fr'
                ? 'Partager cette page'
                : 'Share this page'}
            </Button>

            {entry.openingHours && (
              <div className="pt-3 border-t border-[rgba(38,38,38,0.08)]">
                <p className="text-xs font-bold text-[#6b6b6b] uppercase tracking-wider">
                  {language === 'fr' ? 'Horaires' : 'Hours'}
                </p>
                <p className="text-[14px] font-semibold text-[#262626] mt-1">
                  {entry.openingHours}
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
