import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
    './platform/app/**/*.{js,ts,jsx,tsx,mdx}',
    './platform/lib/**/*.{js,ts,jsx,tsx,mdx}',
    '../packages/ui/src/**/*.{js,ts,jsx,tsx}',
    './packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        kazibox: {
          primary: 'var(--kazibox-primary, #075065)',
          'primary-hover': 'var(--kazibox-primary-hover, #053e4f)',
          'primary-soft': 'var(--kazibox-primary-soft, #e6f4f5)',
          cta: 'var(--kazibox-cta, #b7e94b)',
          'cta-hover': 'var(--kazibox-cta-hover, #a5da36)',
          'cta-secondary': 'var(--kazibox-cta-secondary, #faf8f7)',
          accent: 'var(--kazibox-accent, #ffc600)',
          mint: 'var(--kazibox-mint, #e8f5e6)',
          'nav-active': 'var(--kazibox-nav-active-bg, #f0f5ef)',
          ink: 'var(--kazibox-text, #262626)',
          dark: 'var(--kazibox-text, #262626)',
          muted: 'var(--kazibox-muted, #6b6b6b)',
          stone: 'var(--kazibox-bg, #f5f5f3)',
          field: 'var(--kazibox-field, #f0f0ed)',
          disabled: 'var(--kazibox-disabled, #ededea)',
          grabber: 'var(--kazibox-grabber, #d9d9d6)',
          border: 'var(--kazibox-border, rgba(38, 38, 38, 0.08))',
          bg: 'var(--kazibox-bg, #f5f5f3)',
          danger: 'var(--kazibox-danger, #b42318)',
          'cat-health-bg': '#fbe6ee',
          'cat-health-icon': '#a32f5a',
          'cat-stock-bg': '#ede8fa',
          'cat-stock-icon': '#5a3eae',
          'cat-sales-bg': '#ffebd6',
          'cat-sales-icon': '#9a4a00',
          'cat-finance-bg': '#d4e5da',
          'cat-finance-icon': '#0b5340',
          'cat-transport-bg': '#e0eefa',
          'cat-transport-icon': '#1d5c9e',
          'cat-training-bg': '#fcf2c7',
        },
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        tile: '18px',
        field: '18px',
        row: '24px',
        card: '28px',
        hero: '28px',
        sheet: '32px',
        pill: '999px',
      },
      boxShadow: {
        'kazibox-card': '0 6px 24px 0 rgba(8, 46, 38, 0.10)',
        'kazibox-elevated': '0 8px 24px 0 rgba(8, 46, 38, 0.16)',
        'kazibox-sheet': '0 8px 24px 0 rgba(38, 38, 38, 0.16)',
        'kazibox-teal': '0 6px 20px 0 rgba(7, 80, 101, 0.30)',
      },
    },
  },
  plugins: [],
};

export default config;
