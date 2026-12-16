'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button, Card, Input } from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';

export default function BusinessCardToolPage() {
  const { language } = useTranslation();
  const [name, setName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [copied, setCopied] = useState(false);

  const downloadVCard = () => {
    const vcf = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${name || 'Contact KaziBox'}`,
      roleTitle ? `TITLE:${roleTitle}` : '',
      phone ? `TEL;TYPE=CELL:${phone}` : '',
      city ? `ADR:;;${city}` : '',
      'END:VCARD',
    ]
      .filter(Boolean)
      .join('\n');
    const blob = new Blob([vcf], { type: 'text/vcard' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(name || 'kazibox-card').replace(/\s+/g, '-').toLowerCase()}.vcf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyCard = async () => {
    const text = [name, roleTitle, phone, city].filter(Boolean).join(' • ');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-3xl mx-auto">
      <div>
        <Link href="/tools" className="text-sm font-bold text-[#075065] hover:underline">
          &larr; {language === 'fr' ? 'Outils gratuits' : 'Free tools'}
        </Link>
        <h1 className="text-[26px] font-extrabold text-[#262626] mt-1">
          {language === 'fr' ? 'Carte de visite' : 'Business Card'}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card padding="lg" className="space-y-3">
          <Input
            label={language === 'fr' ? 'Nom ou entreprise' : 'Name or business'}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Marie Kabongo"
          />
          <Input
            label={language === 'fr' ? 'Activité / Métier' : 'Trade / Role'}
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            placeholder="Ex. Boutique Mama Kito"
          />
          <Input
            label={language === 'fr' ? 'Téléphone / WhatsApp' : 'Phone / WhatsApp'}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+243 ..."
          />
          <Input
            label={language === 'fr' ? 'Ville / Adresse' : 'City / Address'}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Kinshasa"
          />
        </Card>

        <div className="space-y-4">
          <div className="rounded-[28px] bg-[#075065] text-white p-6 shadow-[0_8px_24px_0_rgba(8,46,38,0.16)] space-y-4">
            <div className="w-12 h-12 rounded-[18px] bg-[#b7e94b] text-[#075065] font-extrabold flex items-center justify-center text-xl">
              {(name || 'K').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-[22px] font-extrabold">{name || 'Votre Nom'}</h2>
              <p className="text-sm text-[#e6f4f5]">{roleTitle || 'Votre activité'}</p>
            </div>
            <div className="pt-3 border-t border-white/15 text-sm space-y-1 text-[#e6f4f5]">
              <p>📞 {phone || '+243 ...'}</p>
              <p>📍 {city || 'Ville'}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={downloadVCard}>
              {language === 'fr' ? 'Télécharger (.vcf)' : 'Download (.vcf)'}
            </Button>
            <Button variant="secondary" onClick={copyCard}>
              {copied ? '✓ Copié' : language === 'fr' ? 'Copier' : 'Copy'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
