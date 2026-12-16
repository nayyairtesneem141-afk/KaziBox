'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Card, Chip, Input } from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';
import { platformConfig } from '@/config';

const TRADES = [
  'Commerce et vente',
  'Transport et mobilité',
  'Artisans et services',
  'Argent et gestion',
  'Éducation',
  'Construction et immobilier',
  'Santé et pharmacies',
  'Restauration et alimentation',
  'Autres secteurs',
];

const NEEDS = [
  'Enregistrer mes ventes',
  'Suivre mes dépenses',
  'Calculateur de bénéfice',
  'Gérer mon stock',
  'Suivre mes clients',
  'Faire des factures',
  'Trouver des fournisseurs',
  'Gérer mes chauffeurs',
  'Être visible en ligne',
  'Recevoir des paiements',
];

export default function OnboardingPage() {
  const router = useRouter();
  const { language } = useTranslation();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedTrade, setSelectedTrade] = useState<string>('');
  const [customTrade, setCustomTrade] = useState('');
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>([]);

  const toggleNeed = (need: string) => {
    setSelectedNeeds((prev) =>
      prev.includes(need) ? prev.filter((n) => n !== need) : [...prev, need]
    );
  };

  const finishOnboarding = () => {
    try {
      localStorage.setItem(
        'kazibox_onboarding_prefs',
        JSON.stringify({ trade: selectedTrade || customTrade, needs: selectedNeeds })
      );
    } catch {
      // ignore
    }
    router.push('/modules/catalogue?view=need');
  };

  return (
    <div className="min-h-screen bg-[#f5f5f3] flex flex-col justify-center py-10 px-4">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl mb-4 flex items-center justify-between">
        <Link href="/">
          <img
            src={platformConfig.logo}
            alt={platformConfig.platformName}
            className="h-9 w-auto object-contain"
          />
        </Link>
        <span className="text-xs font-extrabold text-[#075065] bg-[#e8f5e6] px-3 py-1 rounded-full">
          {language === 'fr' ? `Étape ${step} sur 2` : `Step ${step} of 2`}
        </span>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-xl">
        <Card padding="lg" className="space-y-6">
          {step === 1 ? (
            <>
              <div>
                <h1 className="text-[24px] font-extrabold text-[#262626]">
                  {language === 'fr' ? 'Quel est votre métier ?' : 'What is your trade?'}
                </h1>
                <p className="text-sm text-[#6b6b6b] mt-1">
                  {language === 'fr'
                    ? 'Nous vous proposerons les outils adaptés à votre activité.'
                    : 'We will recommend tools tailored to your business.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {TRADES.map((trade) => (
                  <Chip
                    key={trade}
                    onCard
                    active={selectedTrade === trade}
                    onClick={() => setSelectedTrade(trade)}
                  >
                    {trade}
                  </Chip>
                ))}
              </div>

              <Input
                label={language === 'fr' ? 'Autre' : 'Other'}
                value={customTrade}
                onChange={(e) => setCustomTrade(e.target.value)}
                placeholder={language === 'fr' ? 'Écrivez votre métier' : 'Type your trade'}
              />

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button variant="outline" onClick={() => setStep(2)}>
                  {language === 'fr' ? 'Passer' : 'Skip'}
                </Button>
                <Button variant="primary" onClick={() => setStep(2)}>
                  {language === 'fr' ? 'Continuer' : 'Continue'}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div>
                <h1 className="text-[24px] font-extrabold text-[#262626]">
                  {language === 'fr' ? 'De quoi avez-vous besoin ?' : 'What do you need?'}
                </h1>
                <p className="text-sm text-[#6b6b6b] mt-1">
                  {language === 'fr'
                    ? 'Choisissez une ou plusieurs options. Vous pourrez changer plus tard.'
                    : 'Select one or more options. You can change this later.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {NEEDS.map((need) => (
                  <Chip
                    key={need}
                    onCard
                    active={selectedNeeds.includes(need)}
                    onClick={() => toggleNeed(need)}
                  >
                    {need}
                  </Chip>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button variant="outline" onClick={() => setStep(1)}>
                  {language === 'fr' ? 'Retour' : 'Back'}
                </Button>
                <Button variant="primary" onClick={finishOnboarding}>
                  {language === 'fr'
                    ? 'Voir mes outils recommandés'
                    : 'See recommended tools'}
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
