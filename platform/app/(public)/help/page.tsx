'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button, Card, ListRow, SearchBar } from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';
import { useAudioAndVoice } from '../../components/AudioAndVoiceProvider';

const FAQS = [
  {
    qFr: 'Comment activer une application ?',
    qEn: 'How do I activate an application?',
    aFr: 'Ouvrez le catalogue « Trouver une application », choisissez l’outil adapté puis cliquez sur « Activer ».',
    aEn: 'Open "Find an application", pick the tool you need, and tap "Activate".',
  },
  {
    qFr: 'Comment payer avec Mobile Money ?',
    qEn: 'How do I pay with Mobile Money?',
    aFr: 'Dans « Mon abonnement Flex », choisissez votre formule puis sélectionnez Mobile Money (Wave, Orange, MTN, M-Pesa, Airtel) lors du paiement.',
    aEn: 'In "My Flex Subscription", choose your plan and select Mobile Money at checkout.',
  },
  {
    qFr: 'Comment créer ma page professionnelle ?',
    qEn: 'How do I create my business page?',
    aFr: 'Rendez-vous dans « Près de moi » (Annuaire) puis cliquez sur « Créer ma page gratuitement ».',
    aEn: 'Open the Business Directory and click "Create my free page".',
  },
  {
    qFr: 'Comment changer de formule ?',
    qEn: 'How do I switch plans?',
    aFr: 'Ouvrez « Mon abonnement Flex » pour comparer les formules et passer à une offre supérieure ou inférieure.',
    aEn: 'Open "My Flex Subscription" to compare plans and upgrade or adjust your tier.',
  },
];

export default function HelpAndSupportPage() {
  const { language } = useTranslation();
  const { openVoiceSearch } = useAudioAndVoice();
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const q = query.trim().toLowerCase();
  const visibleFaqs = FAQS.filter(
    (f) =>
      !q ||
      f.qFr.toLowerCase().includes(q) ||
      f.qEn.toLowerCase().includes(q) ||
      f.aFr.toLowerCase().includes(q) ||
      f.aEn.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <div>
        <h1 className="text-[26px] leading-[30px] sm:text-[28px] sm:leading-[36px] font-extrabold text-[#262626]">
          {language === 'fr' ? 'Aide et assistance' : 'Help & Support'}
        </h1>
        <p className="text-[15px] text-[#6b6b6b] mt-1">
          {language === 'fr'
            ? 'Consultez les réponses aux questions fréquentes ou contactez notre équipe.'
            : 'Browse frequently asked questions or contact our support team.'}
        </p>
      </div>

      <SearchBar
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onVoiceClick={openVoiceSearch}
        placeholder={
          language === 'fr'
            ? 'Comment pouvons-nous vous aider ?'
            : 'How can we help you?'
        }
      />

      {/* Quick Topics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Link href="/login">
          <Card padding="md" hoverEffect className="h-full space-y-1">
            <span className="text-xl">👤</span>
            <p className="font-bold text-[#262626]">
              {language === 'fr' ? 'Mon compte' : 'My account'}
            </p>
            <p className="text-xs text-[#6b6b6b]">
              {language === 'fr' ? 'Connexion et profil' : 'Sign in & profile'}
            </p>
          </Card>
        </Link>
        <Link href="/modules/catalogue">
          <Card padding="md" hoverEffect className="h-full space-y-1">
            <span className="text-xl">⊞</span>
            <p className="font-bold text-[#262626]">Applications</p>
            <p className="text-xs text-[#6b6b6b]">
              {language === 'fr' ? 'Activation et usage' : 'Activation & usage'}
            </p>
          </Card>
        </Link>
        <Link href="/billing">
          <Card padding="md" hoverEffect className="h-full space-y-1">
            <span className="text-xl">💳</span>
            <p className="font-bold text-[#262626]">
              {language === 'fr' ? 'Abonnement' : 'Subscription'}
            </p>
            <p className="text-xs text-[#6b6b6b]">Flex & Mobile Money</p>
          </Card>
        </Link>
        <Link href="/directory">
          <Card padding="md" hoverEffect className="h-full space-y-1">
            <span className="text-xl">📍</span>
            <p className="font-bold text-[#262626]">
              {language === 'fr' ? 'Annuaire' : 'Directory'}
            </p>
            <p className="text-xs text-[#6b6b6b]">
              {language === 'fr' ? 'Fiches et visibilité' : 'Listings & visibility'}
            </p>
          </Card>
        </Link>
      </section>

      {/* FAQs + Contact */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-[19px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'Questions fréquentes' : 'Frequently Asked Questions'}
          </h2>
          {visibleFaqs.map((faq, idx) => (
            <div key={idx} className="space-y-2">
              <ListRow
                title={language === 'fr' ? faq.qFr : faq.qEn}
                icon={<span>?</span>}
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              />
              {openIdx === idx && (
                <div className="px-5 py-3.5 rounded-[18px] bg-white border border-[rgba(38,38,38,0.08)] text-[14px] text-[#6b6b6b]">
                  {language === 'fr' ? faq.aFr : faq.aEn}
                </div>
              )}
            </div>
          ))}
        </div>

        <Card padding="lg" className="space-y-4 h-fit">
          <h3 className="text-[18px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'Besoin d’aide maintenant ?' : 'Need help right now?'}
          </h3>
          <p className="text-sm text-[#6b6b6b]">
            {language === 'fr'
              ? 'Notre équipe répond en français, du lundi au samedi.'
              : 'Our support team replies Monday through Saturday.'}
          </p>
          <a
            href="https://wa.me/"
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <Button variant="primary" fullWidth>
              {language === 'fr' ? 'Nous écrire sur WhatsApp' : 'Message us on WhatsApp'}
            </Button>
          </a>
          <Link href="/directory">
            <Button variant="secondary" fullWidth>
              {language === 'fr' ? 'Annuaire d’assistance' : 'Support directory'}
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
