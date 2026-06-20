import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1B2A4A',
          50: '#F2F4F8',
          100: '#E2E7F0',
          200: '#C3CCDF',
          300: '#94A3C2',
          400: '#5E73A0',
          500: '#3C4F7C',
          600: '#2A3B62',
          700: '#1B2A4A',
          800: '#141F37',
          900: '#0D1424',
        },
        sgred: {
          DEFAULT: '#D42B2B',
          light: '#EF4444',
          dark: '#A81F1F',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(27, 42, 74, 0.08), 0 1px 2px rgba(27, 42, 74, 0.04)',
        'card-hover': '0 8px 24px rgba(27, 42, 74, 0.12)',
      },
    },
  },
  plugins: [],
};

export default config;
