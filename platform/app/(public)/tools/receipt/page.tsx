'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button, Card, Input, Select } from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';

export default function ReceiptToolPage() {
  const { language } = useTranslation();
  const [payer, setPayer] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('FC');
  const [method, setMethod] = useState('Mobile Money');
  const [motif, setMotif] = useState('');
  const [copied, setCopied] = useState(false);

  const copyReceipt = async () => {
    const text = [
      `*REÇU DE PAIEMENT*`,
      payer ? `Reçu de : ${payer}` : '',
      `Montant : ${(Number(amount) || 0).toLocaleString()} ${currency}`,
      `Mode : ${method}`,
      motif ? `Motif : ${motif}` : '',
      `Date : ${new Date().toLocaleDateString('fr-FR')}`,
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-2xl mx-auto">
      <div>
        <Link href="/tools" className="text-sm font-bold text-[#075065] hover:underline">
          &larr; {language === 'fr' ? 'Outils gratuits' : 'Free tools'}
        </Link>
        <h1 className="text-[26px] font-extrabold text-[#262626] mt-1">
          {language === 'fr' ? 'Reçu de paiement' : 'Payment Receipt'}
        </h1>
      </div>

      <Card padding="lg" className="space-y-4">
        <Input
          label={language === 'fr' ? 'Nom du payeur / client' : 'Payer name'}
          value={payer}
          onChange={(e) => setPayer(e.target.value)}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label={language === 'fr' ? 'Montant reçu' : 'Amount'}
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <Input
            label={language === 'fr' ? 'Devise' : 'Currency'}
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          />
        </div>
        <Select
          label={language === 'fr' ? 'Moyen de paiement' : 'Payment method'}
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          options={[
            { value: 'Mobile Money', label: 'Mobile Money' },
            { value: 'Espèces', label: language === 'fr' ? 'Espèces' : 'Cash' },
            { value: 'Carte / Virement', label: language === 'fr' ? 'Carte / Virement' : 'Card / Transfer' },
          ]}
        />
        <Input
          label={language === 'fr' ? 'Motif' : 'Reason'}
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
        />
        <div className="flex flex-wrap gap-3 pt-2">
          <Button variant="primary" onClick={copyReceipt}>
            {copied ? '✓ Copié' : language === 'fr' ? 'Copier pour WhatsApp' : 'Copy for WhatsApp'}
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            🖨️ {language === 'fr' ? 'Imprimer' : 'Print'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
