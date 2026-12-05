import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';

// SafeBridge design tokens (SDS §11). Light theme only.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: '1rem', screens: { '2xl': '1200px' } },
    extend: {
      colors: {
        background: '#FAFAF7',
        surface: '#FFFFFF',
        foreground: '#1E293B',
        muted: { DEFAULT: '#F1F1EC', foreground: '#475569' },
        border: '#E4E4DE',
        input: '#D6D6CF',
        ring: '#0F766E',
        primary: { DEFAULT: '#0F766E', foreground: '#FFFFFF', soft: '#E6F2F1', dark: '#0B5A54' },
        accent: { DEFAULT: '#7C6FD6', foreground: '#FFFFFF', soft: '#EFEDFB', dark: '#5A4DB8' },
        rose: { DEFAULT: '#F4A7B9', soft: '#FDEEF2', dark: '#9F3A55' },
        success: { DEFAULT: '#2F7D55', soft: '#E8F3EC' },
        warning: { DEFAULT: '#8A5A00', soft: '#FBF1DC' },
        danger: { DEFAULT: '#B4232F', soft: '#FBEAEA' },
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', '"Noto Sans Ethiopic"', 'system-ui', 'sans-serif'],
        body: ['Inter', '"Noto Sans Ethiopic"', 'system-ui', 'sans-serif'],
        ethiopic: ['"Noto Sans Ethiopic"', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: { base: ['1rem', { lineHeight: '1.6' }] },
      borderRadius: { '2xl': '1rem', '3xl': '1.5rem' },
      boxShadow: {
        soft: '0 1px 2px rgba(30,41,59,0.04), 0 4px 16px rgba(30,41,59,0.06)',
        lift: '0 2px 4px rgba(30,41,59,0.05), 0 12px 32px rgba(30,41,59,0.08)',
      },
    },
  },
  plugins: [animate],
} satisfies Config;
