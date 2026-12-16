'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button, Card, Input } from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';

interface LineItem {
  name: string;
  qty: number;
  price: number;
}

export default function SimpleInvoiceToolPage() {
  const { language } = useTranslation();
  const [seller, setSeller] = useState('');
  const [client, setClient] = useState('');
  const [currency, setCurrency] = useState('FC');
  const [items, setItems] = useState<LineItem[]>([{ name: '', qty: 1, price: 0 }]);
  const [copied, setCopied] = useState(false);

  const total = items.reduce((sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0), 0);

  const addItem = () => setItems([...items, { name: '', qty: 1, price: 0 }]);
  const updateItem = (idx: number, patch: Partial<LineItem>) => {
    setItems(items.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };
  const removeItem = (idx: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== idx));
  };

  const copyForWhatsApp = async () => {
    const lines = items
      .filter((i) => i.name.trim() || i.price > 0)
      .map(
        (i) =>
          `• ${i.name || 'Article'} x${i.qty} = ${(i.qty * i.price).toLocaleString()} ${currency}`
      );
    const text = [
      `*FACTURE* ${seller ? `— ${seller}` : ''}`,
      client ? `Client : ${client}` : '',
      ...lines,
      `*Total : ${total.toLocaleString()} ${currency}*`,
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
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <Link href="/tools" className="text-sm font-bold text-[#075065] hover:underline">
            &larr; {language === 'fr' ? 'Outils gratuits' : 'Free tools'}
          </Link>
          <h1 className="text-[26px] font-extrabold text-[#262626] mt-1">
            {language === 'fr' ? 'Facture simple' : 'Simple Invoice'}
          </h1>
          <p className="text-sm text-[#6b6b6b]">
            {language === 'fr'
              ? 'Créer et partager une facture • Gratuit, sans compte.'
              : 'Create and share an invoice • Free, no account needed.'}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => window.print()}>
          🖨️ {language === 'fr' ? 'Imprimer / PDF' : 'Print / PDF'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding="lg" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label={language === 'fr' ? 'Votre entreprise / nom' : 'Your business'}
              value={seller}
              onChange={(e) => setSeller(e.target.value)}
              placeholder="Ex. Boutique Mama Kito"
            />
            <Input
              label={language === 'fr' ? 'Devise' : 'Currency'}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              placeholder="FC / XOF / USD"
            />
          </div>
          <Input
            label={language === 'fr' ? 'Client' : 'Customer'}
            value={client}
            onChange={(e) => setClient(e.target.value)}
            placeholder={language === 'fr' ? 'Nom du client' : 'Customer name'}
          />

          <div className="space-y-3">
            {items.map((item, idx) => (
              <div key={idx} className="p-4 rounded-[20px] bg-[#f5f5f3] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#6b6b6b]">
                    {language === 'fr' ? `Article ${idx + 1}` : `Item ${idx + 1}`}
                  </span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="text-xs font-bold text-[#b42318] cursor-pointer"
                    >
                      {language === 'fr' ? 'Supprimer' : 'Remove'}
                    </button>
                  )}
                </div>
                <Input
                  placeholder={language === 'fr' ? 'Ex. Pagne wax' : 'Item description'}
                  value={item.name}
                  onChange={(e) => updateItem(idx, { name: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label={language === 'fr' ? 'Quantité' : 'Qty'}
                    type="number"
                    min={1}
                    value={String(item.qty)}
                    onChange={(e) => updateItem(idx, { qty: Number(e.target.value) || 0 })}
                  />
                  <Input
                    label={`${language === 'fr' ? 'Prix' : 'Price'} (${currency})`}
                    type="number"
                    min={0}
                    value={String(item.price)}
                    onChange={(e) => updateItem(idx, { price: Number(e.target.value) || 0 })}
                  />
                </div>
              </div>
            ))}
          </div>

          <Button variant="secondary" fullWidth onClick={addItem}>
            + {language === 'fr' ? 'Ajouter une ligne' : 'Add line'}
          </Button>
        </Card>

        {/* Live Preview */}
        <Card padding="lg" className="flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[rgba(38,38,38,0.08)] pb-3">
              <div>
                <p className="text-xs font-extrabold text-[#6b6b6b] uppercase tracking-wider">
                  {language === 'fr' ? 'FACTURE' : 'INVOICE'}
                </p>
                <p className="font-bold text-[#262626]">{seller || 'KaziBox'}</p>
              </div>
              <p className="text-xs text-[#6b6b6b]">
                {new Date().toLocaleDateString(language === 'en' ? 'en-US' : 'fr-FR')}
              </p>
            </div>
            <p className="text-sm text-[#262626]">
              <span className="font-bold">{language === 'fr' ? 'Client :' : 'Customer:'}</span>{' '}
              {client || '—'}
            </p>
            <div className="space-y-2 border-t border-b border-[rgba(38,38,38,0.08)] py-3">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm">
                  <span className="text-[#262626]">
                    {item.name || `${language === 'fr' ? 'Article' : 'Item'} ${idx + 1}`} × {item.qty}
                  </span>
                  <span className="font-bold text-[#262626]">
                    {(item.qty * item.price).toLocaleString()} {currency}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-lg font-extrabold text-[#075065]">
              <span>Total</span>
              <span>
                {total.toLocaleString()} {currency}
              </span>
            </div>
          </div>

          <Button variant="primary" fullWidth onClick={copyForWhatsApp}>
            {copied
              ? language === 'fr'
                ? 'Copié pour WhatsApp ✓'
                : 'Copied for WhatsApp ✓'
              : language === 'fr'
              ? 'Copier pour WhatsApp'
              : 'Copy for WhatsApp'}
          </Button>
        </Card>
      </div>
    </div>
  );
}
