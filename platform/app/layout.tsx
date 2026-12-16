import type { Metadata, Viewport } from 'next';
import './globals.css';
import { platformConfig } from '@/config';
import { I18nProvider } from '@/lib/i18n';
import { PwaProvider } from '@/lib/pwa';
import { SessionProvider } from '@/lib/useSession';
import { PwaBanners } from './components/PwaBanners';
import { GoogleTranslator } from './components/GoogleTranslator';

export const metadata: Metadata = {
  title: {
    default: platformConfig.platformName,
    template: `%s | ${platformConfig.platformName}`,
  },
  description: platformConfig.tagline,
  applicationName: platformConfig.platformName,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: platformConfig.platformName,
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#6D28D9',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="icon" href="/icon.png" />
        <link rel="apple-touch-icon" href="/icon.png" />
      </head>
      <body className="min-h-screen bg-[#f5f5f3] text-[#262626] antialiased selection:bg-[#e6f4f5] selection:text-[#075065]">
        <I18nProvider>
          <SessionProvider>
            <PwaProvider>
              <PwaBanners />
              <GoogleTranslator />
              {children}
            </PwaProvider>
          </SessionProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
