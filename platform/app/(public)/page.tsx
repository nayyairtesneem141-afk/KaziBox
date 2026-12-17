'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge, Button, Card, ListRow, SearchBar } from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';
import { platformConfig } from '@/config';
import { useAudioAndVoice } from '../components/AudioAndVoiceProvider';

export default function LandingPage() {
  const router = useRouter();
  const { language } = useTranslation();
  const { openVoiceSearch } = useAudioAndVoice();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Dark Teal Typographic Hero */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#075065] text-white p-6 sm:p-10 shadow-[0_8px_24px_0_rgba(8,46,38,0.16)]">
        <img
          src="/assets/05-illustrations/motif-boites-hero.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute right-0 top-0 h-full w-auto opacity-15 object-cover"
        />
        <div className="relative z-10 max-w-2xl space-y-5">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/15 text-[#b7e94b] text-xs font-extrabold tracking-wide">
            {language === 'fr'
              ? 'Des solutions pensées pour nos réalités africaines'
              : 'Digital tools built for real local businesses'}
          </span>
          <h1 className="text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] font-extrabold text-white">
            {language === 'fr'
              ? 'Des outils pensés pour votre réalité.'
              : 'Tools designed for your reality.'}
          </h1>
          <p className="text-[16px] leading-[24px] text-[#e6f4f5] font-medium">
            {language === 'fr'
              ? 'Gérez votre activité, simplifiez votre travail et trouvez les solutions adaptées à vos besoins. Tout cela dans la même box.'
              : 'Run your business, simplify daily operations, and activate the tools that fit your trade—all in one place.'}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/modules/catalogue">
              <Button variant="secondary" size="md">
                {language === 'fr' ? 'Découvrir les outils' : 'Explore tools'}
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="primary" size="md">
                {language === 'fr' ? 'Créer mon compte gratuit' : 'Create my free account'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Search Entry */}
      <section className="space-y-3">
        <h2 className="text-[20px] leading-[26px] font-extrabold text-[#262626]">
          {language === 'fr'
            ? 'Quel est votre métier ou votre besoin ?'
            : 'What is your trade or need?'}
        </h2>
        <form onSubmit={handleSearch}>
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
        </form>
        <p className="text-[13px] leading-[18px] text-[#6b6b6b]">
          {language === 'fr'
            ? 'Vous ne savez pas quel outil choisir ? Décrivez votre situation : KaziBox vous proposera des pistes.'
            : 'Not sure which tool to pick? Describe your need and KaziBox will guide you.'}
        </p>
      </section>

      {/* Three Discovery Entry Points */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card padding="md" className="flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="w-12 h-12 rounded-[18px] bg-[#e8f5e6] text-[#075065] flex items-center justify-center">
              <img src="/assets/06-icones-interface/metier.svg" alt="" className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="text-[19px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Mon métier' : 'My trade'}
            </h3>
            <p className="text-[15px] leading-[22px] text-[#6b6b6b]">
              {language === 'fr'
                ? 'Trouvez des solutions adaptées à votre activité : restaurant, commerce, santé, artisans...'
                : 'Find tools tailored to your sector: retail, food, health, services...'}
            </p>
          </div>
          <Link href="/modules/catalogue?view=trade">
            <Button variant="outline" size="md" fullWidth>
              {language === 'fr' ? 'Choisir mon métier' : 'Choose my trade'}
            </Button>
          </Link>
        </Card>

        <Card padding="md" className="flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="w-12 h-12 rounded-[18px] bg-[#e6f4f5] text-[#075065] flex items-center justify-center">
              <img src="/assets/06-icones-interface/besoin.svg" alt="" className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="text-[19px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Ce que je veux faire' : 'What I want to do'}
            </h3>
            <p className="text-[15px] leading-[22px] text-[#6b6b6b]">
              {language === 'fr'
                ? 'Organiser un budget, planifier des horaires, gérer des achats, suivre un chantier...'
                : 'Track expenses, schedule staff, manage stock, send invoices...'}
            </p>
          </div>
          <Link href="/modules/catalogue?view=need">
            <Button variant="outline" size="md" fullWidth>
              {language === 'fr' ? 'Choisir un besoin' : 'Choose a need'}
            </Button>
          </Link>
        </Card>

        <Card padding="md" className="flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="w-12 h-12 rounded-[18px] bg-[#ffebd6] text-[#9a4a00] flex items-center justify-center">
              <img src="/assets/06-icones-interface/lieu.svg" alt="" className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="text-[19px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Près de chez vous' : 'Near you'}
            </h3>
            <p className="text-[15px] leading-[22px] text-[#6b6b6b]">
              {language === 'fr'
                ? 'Trouvez rapidement des professionnels, pharmacies et commerces autour de vous.'
                : 'Quickly find verified professionals and local businesses nearby.'}
            </p>
          </div>
          <Link href="/directory">
            <Button variant="outline" size="md" fullWidth>
              {language === 'fr' ? 'Ouvrir l’annuaire' : 'Open directory'}
            </Button>
          </Link>
        </Card>
      </section>

      {/* Comment ça marche ? */}
      <section className="space-y-4">
        <h2 className="text-[21px] leading-[28px] font-extrabold text-[#262626]">
          {language === 'fr' ? 'Comment ça marche ?' : 'How does it work?'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card padding="md" className="space-y-2">
            <Badge variant="step-current">1</Badge>
            <h3 className="text-[17px] font-bold text-[#262626]">
              {language === 'fr' ? 'Créez votre compte' : 'Create your account'}
            </h3>
            <p className="text-[14px] leading-[20px] text-[#6b6b6b]">
              {language === 'fr'
                ? 'Avec votre téléphone ou e-mail, en 1 minute.'
                : 'With your phone number or email, in 1 minute.'}
            </p>
          </Card>
          <Card padding="md" className="space-y-2">
            <Badge variant="step-next">2</Badge>
            <h3 className="text-[17px] font-bold text-[#262626]">
              {language === 'fr' ? 'Choisissez vos outils' : 'Pick your tools'}
            </h3>
            <p className="text-[14px] leading-[20px] text-[#6b6b6b]">
              {language === 'fr'
                ? 'Selon votre métier et vos besoins du moment.'
                : 'Tailored to your trade and daily needs.'}
            </p>
          </Card>
          <Card padding="md" className="space-y-2">
            <Badge variant="step-next">3</Badge>
            <h3 className="text-[17px] font-bold text-[#262626]">
              {language === 'fr' ? 'Gérez votre activité' : 'Run your business'}
            </h3>
            <p className="text-[14px] leading-[20px] text-[#6b6b6b]">
              {language === 'fr'
                ? 'Tout au même endroit, sur téléphone ou ordinateur.'
                : 'All in one place, on mobile or desktop.'}
            </p>
          </Card>
        </div>
      </section>

      {/* Free Tools Without Signup */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[21px] leading-[28px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Outils gratuits, sans inscription' : 'Free tools, no sign-up'}
            </h2>
            <Badge variant="free" size="sm">
              {language === 'fr' ? 'Gratuit' : 'Free'}
            </Badge>
          </div>
          <Link href="/tools" className="text-[15px] font-bold text-[#075065] hover:underline">
            {language === 'fr' ? 'Voir tous les outils →' : 'See all tools →'}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ListRow
            title={language === 'fr' ? 'Calculateur de bénéfice' : 'Profit Calculator'}
            subtitle={language === 'fr' ? 'Ventes moins dépenses, en un clic' : 'Sales minus costs in one tap'}
            icon={<img src="/assets/06-icones-interface/calculatrice.svg" alt="" className="w-6 h-6" aria-hidden="true" />}
            onClick={() => router.push('/modules/tool-margin-calculator')}
          />
          <ListRow
            title={language === 'fr' ? 'Créer une facture' : 'Create an invoice'}
            subtitle={language === 'fr' ? 'Une facture simple à partager sur WhatsApp' : 'Simple invoice to share on WhatsApp'}
            icon={<img src="/assets/06-icones-interface/facture.svg" alt="" className="w-6 h-6" aria-hidden="true" />}
            onClick={() => router.push('/tools/invoice')}
          />
          <ListRow
            title={language === 'fr' ? 'Devis rapide' : 'Quick quote'}
            subtitle={language === 'fr' ? 'Préparez un devis clair en 2 minutes' : 'Prepare a clear quote in 2 minutes'}
            icon={<img src="/assets/06-icones-interface/document-text.svg" alt="" className="w-6 h-6" aria-hidden="true" />}
            onClick={() => router.push('/tools/quote')}
          />
          <ListRow
            title={language === 'fr' ? 'Ma carte de visite' : 'My business card'}
            subtitle={language === 'fr' ? 'Partagez vos contacts facilement' : 'Share your contact details easily'}
            icon={<img src="/assets/06-icones-interface/carnet.svg" alt="" className="w-6 h-6" aria-hidden="true" />}
            onClick={() => router.push('/tools/business-card')}
          />
        </div>
      </section>

      {/* Bottom CTA + Footer */}
      <Card padding="lg" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-[20px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'Prêt à simplifier votre activité ?' : 'Ready to simplify your business?'}
          </h3>
          <p className="text-[15px] text-[#6b6b6b] mt-1">
            {language === 'fr'
              ? 'Créez votre compte gratuit et activez vos premiers outils.'
              : 'Create your free account and activate your first tools.'}
          </p>
        </div>
        <Link href="/register" className="shrink-0">
          <Button variant="primary" size="md">
            {language === 'fr' ? 'Créer mon compte gratuit' : 'Create my free account'}
          </Button>
        </Link>
      </Card>

      <footer className="pt-4 border-t border-[rgba(38,38,38,0.08)] grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm text-[#6b6b6b]">
        <div>
          <p className="font-extrabold text-[#262626] mb-2">{platformConfig.platformName}</p>
          <p className="text-xs leading-relaxed">
            {language === 'fr'
              ? 'Des solutions numériques pensées pour nos réalités africaines.'
              : 'Digital tools built for African businesses.'}
          </p>
        </div>
        <div className="space-y-1.5">
          <p className="font-bold text-[#262626]">Services</p>
          <Link href="/modules/catalogue" className="block hover:text-[#075065]">
            {language === 'fr' ? 'SaaS et Outils' : 'SaaS & Tools'}
          </Link>
          <Link href="/tools" className="block hover:text-[#075065]">
            {language === 'fr' ? 'Outils gratuits' : 'Free tools'}
          </Link>
          <Link href="/directory" className="block hover:text-[#075065]">
            {language === 'fr' ? 'Près de chez vous' : 'Near you'}
          </Link>
        </div>
        <div className="space-y-1.5">
          <p className="font-bold text-[#262626]">{language === 'fr' ? 'Mon espace' : 'My space'}</p>
          <Link href="/modules/my-modules" className="block hover:text-[#075065]">
            {language === 'fr' ? 'Mes applications' : 'My apps'}
          </Link>
          <Link href="/billing" className="block hover:text-[#075065]">
            {language === 'fr' ? 'Mon abonnement Flex' : 'My Flex plan'}
          </Link>
          <Link href="/dashboard" className="block hover:text-[#075065]">
            {language === 'fr' ? 'Mon tableau de bord' : 'Dashboard'}
          </Link>
        </div>
        <div className="space-y-1.5">
          <p className="font-bold text-[#262626]">{language === 'fr' ? 'Aide' : 'Help'}</p>
          <Link href="/help" className="block hover:text-[#075065]">
            {language === 'fr' ? 'Aide et assistance' : 'Help & support'}
          </Link>
          <Link href="/login" className="block hover:text-[#075065]">
            {language === 'fr' ? 'Se connecter' : 'Sign in'}
          </Link>
        </div>
      </footer>
    </div>
  );
}
