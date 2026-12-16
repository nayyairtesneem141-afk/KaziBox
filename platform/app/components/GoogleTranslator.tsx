'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/lib/i18n';

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
    __googleTranslateLoaded?: boolean;
  }
}

export const GoogleTranslator: React.FC = () => {
  const { language, setLanguage } = useTranslation();
  const pathname = usePathname();
  const initializedRef = useRef(false);

  useEffect(() => {
    // 1. Setup the Google Translate Init Callback
    window.googleTranslateElementInit = () => {
      if (window.google?.translate?.TranslateElement) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'fr',
            includedLanguages: 'fr,en,es,ar,pt,de',
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false,
          },
          'google_translate_element'
        );
      }
    };

    // 2. Load Google Translate Script if not already present
    if (!window.__googleTranslateLoaded && !document.getElementById('google-translate-script')) {
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.type = 'text/javascript';
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
      window.__googleTranslateLoaded = true;
    } else if (window.google?.translate?.TranslateElement && !initializedRef.current) {
      window.googleTranslateElementInit();
      initializedRef.current = true;
    }

    // 3. Sync if user changes language directly in the Google Translate combo box
    const checkComboInterval = setInterval(() => {
      const combo = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
      if (combo) {
        clearInterval(checkComboInterval);
        combo.addEventListener('change', () => {
          const val = combo.value;
          if (val === 'fr' || val === 'en') {
            setLanguage(val);
          }
        });
      }
    }, 500);

    const timeout = setTimeout(() => clearInterval(checkComboInterval), 10000);

    return () => {
      clearInterval(checkComboInterval);
      clearTimeout(timeout);
    };
  }, [setLanguage]);

  // 4. Handle Next.js route transitions so Google Translate reapplies without glitching
  useEffect(() => {
    if (!pathname) return;

    // Small delay to let new route DOM settle
    const timer = setTimeout(() => {
      if (language && language !== 'fr') {
        const combo = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
        if (combo) {
          combo.value = language;
          combo.dispatchEvent(new Event('change'));
        }
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [pathname, language]);

  return (
    <div
      id="google_translate_element_container"
      className="hidden"
      aria-hidden="true"
    >
      <div id="google_translate_element" />
    </div>
  );
};

