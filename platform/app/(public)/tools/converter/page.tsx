'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button, Card, Input } from '@kazibox/ui';
import { useTranslation } from '@/lib/i18n';

export default function ConverterAndPriceListPage() {
  const { language } = useTranslation();
  const [amount, setAmount] = useState('100');
  const [rate, setRate] = useState('2850');
  const [fromCurr, setFromCurr] = useState('USD');
  const [toCurr, setToCurr] = useState('CDF');

  const [rows, setRows] = useState([{ item: '', price: '' }]);

  const converted = (Number(amount) || 0) * (Number(rate) || 0);

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      <div>
        <Link href="/tools" className="text-sm font-bold text-[#075065] hover:underline">
          &larr; {language === 'fr' ? 'Outils gratuits' : 'Free tools'}
        </Link>
        <h1 className="text-[26px] font-extrabold text-[#262626] mt-1">
          {language === 'fr' ? 'Convertisseur & Liste de prix' : 'Converter & Price List'}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card padding="lg" className="space-y-4">
          <h2 className="text-[19px] font-extrabold text-[#262626]">
            {language === 'fr' ? 'Convertisseur de devises' : 'Currency Converter'}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label={language === 'fr' ? 'Devise source' : 'From'}
              value={fromCurr}
              onChange={(e) => setFromCurr(e.target.value)}
            />
            <Input
              label={language === 'fr' ? 'Devise cible' : 'To'}
              value={toCurr}
              onChange={(e) => setToCurr(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label={language === 'fr' ? 'Montant' : 'Amount'}
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <Input
              label={language === 'fr' ? 'Taux du jour' : 'Exchange rate'}
              type="number"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </div>
          <div className="p-4 rounded-[18px] bg-[#e8f5e6] text-[#075065]">
            <p className="text-xs font-bold uppercase">
              {amount || 0} {fromCurr} =
            </p>
            <p className="text-[24px] font-extrabold">
              {converted.toLocaleString()} {toCurr}
            </p>
          </div>
        </Card>

        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[19px] font-extrabold text-[#262626]">
              {language === 'fr' ? 'Liste de prix' : 'Price List'}
            </h2>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              🖨️ {language === 'fr' ? 'Imprimer' : 'Print'}
            </Button>
          </div>
          <div className="space-y-2.5">
            {rows.map((r, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-2">
                <Input
                  placeholder={language === 'fr' ? 'Produit / service' : 'Product / service'}
                  value={r.item}
                  onChange={(e) =>
                    setRows(rows.map((x, i) => (i === idx ? { ...x, item: e.target.value } : x)))
                  }
                />
                <Input
                  placeholder={language === 'fr' ? 'Prix' : 'Price'}
                  value={r.price}
                  onChange={(e) =>
                    setRows(rows.map((x, i) => (i === idx ? { ...x, price: e.target.value } : x)))
                  }
                />
              </div>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRows([...rows, { item: '', price: '' }])}
          >
            + {language === 'fr' ? 'Ajouter un article' : 'Add item'}
          </Button>
        </Card>
      </div>
    </div>
  );
}
