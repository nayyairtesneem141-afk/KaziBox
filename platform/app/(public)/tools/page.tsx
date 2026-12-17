'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge, Button, Card, Chip, Input, ListRow } from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';

interface FreeToolDef {
  id: string;
  nameFr: string;
  nameEn: string;
  descFr: string;
  descEn: string;
  category: 'Argent' | 'Documents' | 'Communication' | 'Vente';
  icon: string;
  href: string;
}

const FREE_TOOLS: FreeToolDef[] = [
  {
    id: 'profit-calc',
    nameFr: 'Calculateur de bénéfice',
    nameEn: 'Profit Calculator',
    descFr: 'Ventes moins dépenses, en un clic',
    descEn: 'Sales minus expenses in one tap',
    category: 'Argent',
    icon: '/assets/06-icones-interface/calculatrice.svg',
    href: '/modules/tool-margin-calculator',
  },
  {
    id: 'invoice',
    nameFr: 'Facture simple',
    nameEn: 'Simple Invoice',
    descFr: 'Créer et partager une facture sur WhatsApp',
    descEn: 'Create and share an invoice on WhatsApp',
    category: 'Documents',
    icon: '/assets/06-icones-interface/facture.svg',
    href: '/tools/invoice',
  },
  {
    id: 'quote',
    nameFr: 'Devis rapide',
    nameEn: 'Quick Quote',
    descFr: 'Un devis clair en 2 minutes',
    descEn: 'A clear quote in 2 minutes',
    category: 'Documents',
    icon: '/assets/06-icones-interface/document-text.svg',
    href: '/tools/quote',
  },
  {
    id: 'receipt',
    nameFr: 'Reçu de paiement',
    nameEn: 'Payment Receipt',
    descFr: 'Confirmez un paiement reçu',
    descEn: 'Confirm a received payment',
    category: 'Argent',
    icon: '/assets/06-icones-interface/portefeuille-contour.svg',
    href: '/tools/receipt',
  },
  {
    id: 'business-card',
    nameFr: 'Carte de visite',
    nameEn: 'Business Card',
    descFr: 'Partagez vos coordonnées facilement',
    descEn: 'Share your contact details easily',
    category: 'Communication',
    icon: '/assets/06-icones-interface/carnet.svg',
    href: '/tools/business-card',
  },
  {
    id: 'converter',
    nameFr: 'Convertisseur & Liste de prix',
    nameEn: 'Converter & Price List',
    descFr: 'Convertissez vos montants et publiez vos tarifs',
    descEn: 'Convert amounts and print your price list',
    category: 'Vente',
    icon: '/assets/06-icones-interface/refresh-circle.svg',
    href: '/tools/converter',
  },
  {
    id: 'qr',
    nameFr: 'Générateur QR Code',
    nameEn: 'QR Code Generator',
    descFr: 'Créez un QR code pour votre boutique',
    descEn: 'Create a QR code for your business',
    category: 'Communication',
    icon: '/assets/02-icones-applications/pointageqr.svg',
    href: '/modules/tool-qr-code',
  },
  {
    id: 'img-compress',
    nameFr: 'Compresseur Photo',
    nameEn: 'Image Compressor',
    descFr: 'Allégez vos photos produits',
    descEn: 'Optimize product photos for mobile',
    category: 'Documents',
    icon: '/assets/02-icones-applications/kazistock.svg',
    href: '/modules/tool-image-compressor',
  },
  {
    id: 'img-pdf',
    nameFr: 'Convertisseur JPG → PDF',
    nameEn: 'JPG to PDF',
    descFr: 'Assemblez vos images en PDF',
    descEn: 'Combine images into a PDF',
    category: 'Documents',
    icon: '/assets/06-icones-interface/document-contour.svg',
    href: '/modules/tool-img-to-pdf',
  },
];

export default function FreeToolsHubPage() {
  const router = useRouter();
  const { language } = useTranslation();
  const [cat, setCat] = useState<'all' | FreeToolDef['category']>('all');

  // Inline Quick Profit Calculator (Desktop p. 51)
  const [salePrice, setSalePrice] = useState('50000');
  const [costPrice, setCostPrice] = useState('20000');
  const [otherExpenses, setOtherExpenses] = useState('5000');

  const profit = (Number(salePrice) || 0) - (Number(costPrice) || 0) - (Number(otherExpenses) || 0);
  const marginPct = Number(salePrice) > 0 ? Math.round((profit / Number(salePrice)) * 100) : 0;

  const visibleTools = FREE_TOOLS.filter((t) => cat === 'all' || t.category === cat);

  return (
    <div className="space-y-8 pb-12">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-[26px] leading-[30px] sm:text-[28px] sm:leading-[36px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'Outils gratuits, sans inscription' : 'Free tools, no sign-up'}
          </h1>
          <Badge variant="free" size="sm">
            {language === 'fr' ? 'Gratuit' : 'Free'}
          </Badge>
        </div>
        <p className="text-[15px] leading-[22px] text-[#6b6b6b] mt-1">
          {language === 'fr'
            ? 'Utilisez ces outils gratuitement, sans créer de compte.'
            : 'Use these tools for free without creating an account.'}
        </p>
      </div>

      {/* Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <Chip active={cat === 'all'} onClick={() => setCat('all')}>
          {language === 'fr' ? 'Tous' : 'All'}
        </Chip>
        {(['Argent', 'Documents', 'Vente', 'Communication'] as const).map((c) => (
          <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
            {c}
          </Chip>
        ))}
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {visibleTools.map((tool) => (
          <ListRow
            key={tool.id}
            title={language === 'fr' ? tool.nameFr : tool.nameEn}
            subtitle={language === 'fr' ? tool.descFr : tool.descEn}
            icon={<img src={tool.icon} alt="" className="w-6 h-6 object-contain" aria-hidden="true" />}
            onClick={() => router.push(tool.href)}
          />
        ))}
      </div>

      {/* Inline Try Now Calculator */}
      <Card padding="lg" className="space-y-4">
        <div>
          <h2 className="text-[20px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'Calculateur de bénéfice express' : 'Quick Profit Calculator'}
          </h2>
          <p className="text-sm text-[#6b6b6b]">
            {language === 'fr' ? 'Gratuit, sans compte.' : 'Free, no account needed.'}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label={language === 'fr' ? 'Prix de vente' : 'Selling price'}
            type="number"
            value={salePrice}
            onChange={(e) => setSalePrice(e.target.value)}
          />
          <Input
            label={language === 'fr' ? 'Coût d’achat' : 'Cost price'}
            type="number"
            value={costPrice}
            onChange={(e) => setCostPrice(e.target.value)}
          />
          <Input
            label={language === 'fr' ? 'Autres dépenses' : 'Other expenses'}
            type="number"
            value={otherExpenses}
            onChange={(e) => setOtherExpenses(e.target.value)}
          />
        </div>
        <div className="p-4 rounded-[18px] bg-[#e8f5e6] flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-xs font-bold text-[#075065] uppercase tracking-wider">
              {language === 'fr' ? 'Votre bénéfice' : 'Your profit'}
            </p>
            <p className="text-[26px] font-extrabold text-[#075065]">
              {profit.toLocaleString()}
            </p>
            <p className="text-xs font-semibold text-[#262626]">
              {language === 'fr' ? `Marge sur le prix de vente : ${marginPct}%` : `Margin: ${marginPct}%`}
            </p>
          </div>
          <Link href="/modules/catalogue">
            <Button variant="outline" size="sm">
              {language === 'fr' ? 'Voir les applications →' : 'See apps →'}
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
