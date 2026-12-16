'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button, Card, Input } from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';

export default function QuickQuoteToolPage() {
  const { language } = useTranslation();
  const [client, setClient] = useState('');
  const [validityDays, setValidityDays] = useState('15');
  const [currency, setCurrency] = useState('FC');
  const [items, setItems] = useState([{ name: '', qty: 1, price: 0 }]);
  const [copied, setCopied] = useState(false);

  const total = items.reduce((s, i) => s + i.qty * i.price, 0);

  const copyQuote = async () => {
    const lines = items.map((i) => `• ${i.name || 'Prestation'} x${i.qty} = ${(i.qty * i.price).toLocaleString()} ${currency}`);
    const text = [
      `*DEVIS*`,
      client ? `Client : ${client}` : '',
      `Validité : ${validityDays} jours`,
      ...lines,
      `*Total estimé : ${total.toLocaleString()} ${currency}*`,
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
    <div className="space-y-6 pb-12 max-w-3xl mx-auto">
      <div>
        <Link href="/tools" className="text-sm font-bold text-[#075065] hover:underline">
          &larr; {language === 'fr' ? 'Outils gratuits' : 'Free tools'}
        </Link>
        <h1 className="text-[26px] font-extrabold text-[#262626] mt-1">
          {language === 'fr' ? 'Devis rapide' : 'Quick Quote'}
        </h1>
      </div>

      <Card padding="lg" className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label={language === 'fr' ? 'Client' : 'Client'}
            value={client}
            onChange={(e) => setClient(e.target.value)}
          />
          <Input
            label={language === 'fr' ? 'Validité (jours)' : 'Validity (days)'}
            type="number"
            value={validityDays}
            onChange={(e) => setValidityDays(e.target.value)}
          />
          <Input
            label={language === 'fr' ? 'Devise' : 'Currency'}
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          />
        </div>

        {items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3 rounded-[18px] bg-[#f5f5f3]">
            <div className="sm:col-span-2">
              <Input
                label={language === 'fr' ? `Prestation ${idx + 1}` : `Item ${idx + 1}`}
                value={item.name}
                onChange={(e) =>
                  setItems(items.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                }
              />
            </div>
            <Input
              label={language === 'fr' ? 'Qté' : 'Qty'}
              type="number"
              value={String(item.qty)}
              onChange={(e) =>
                setItems(items.map((x, i) => (i === idx ? { ...x, qty: Number(e.target.value) || 0 } : x)))
              }
            />
            <Input
              label={language === 'fr' ? 'Prix' : 'Price'}
              type="number"
              value={String(item.price)}
              onChange={(e) =>
                setItems(items.map((x, i) => (i === idx ? { ...x, price: Number(e.target.value) || 0 } : x)))
              }
            />
          </div>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setItems([...items, { name: '', qty: 1, price: 0 }])}
          >
            + {language === 'fr' ? 'Ajouter une ligne' : 'Add line'}
          </Button>
          <p className="text-xl font-extrabold text-[#075065]">
            Total : {total.toLocaleString()} {currency}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="primary" onClick={copyQuote}>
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
