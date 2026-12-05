import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';

// SafeBridge design tokens. Frosted blue-grey visual language (overrides the colors, shapes and
// typography of SDS §11; everything else in §11 still applies). Light theme only.
// Contrast: text and interactive borders are darkened from the reference to meet WCAG AA.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: '1rem', screens: { '2xl': '1200px' } },
    extend: {
      colors: {
        background: '#E9EEF4', // pale blue-grey page
        surface: '#F8FAFD', // near-white panels
        panel: { DEFAULT: '#C9D4E3', deep: '#B9C6D8', light: '#DCE4EF' }, // dusty frosted panels
        foreground: '#17223B', // deep navy, never pure black
        muted: { DEFAULT: '#DCE3ED', foreground: '#3E4A63' },
        border: '#AFBCD0', // hairline (decorative) border
        input: '#6F7D96', // interactive control border (>= 3:1 on surface)
        ring: '#4A54C4',
        primary: { DEFAULT: '#1D2945', foreground: '#FFFFFF', soft: '#D9E1EE', dark: '#0F1830' },
        accent: { DEFAULT: '#4A54C4', foreground: '#FFFFFF', soft: '#E1E4F8', dark: '#343DA0' },
        rose: { DEFAULT: '#E9A7B9', soft: '#F6E5EB', dark: '#8A3450' },
        success: { DEFAULT: '#256B4A', soft: '#DDEDE5' },
        warning: { DEFAULT: '#7A5000', soft: '#F5EBD5' },
        danger: { DEFAULT: '#A51F2B', soft: '#F6E2E4' },
      },
      fontFamily: {
        // Geometric display face at light weights; Noto Sans Ethiopic covers Amharic glyphs.
        heading: ['"Plus Jakarta Sans"', '"Noto Sans Ethiopic"', 'system-ui', 'sans-serif'],
        body: ['Inter', '"Noto Sans Ethiopic"', 'system-ui', 'sans-serif'],
        ethiopic: ['"Noto Sans Ethiopic"', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: { base: ['1rem', { lineHeight: '1.6' }] },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        card: '2rem', // 32px cards
        panel: '2.75rem', // 44px large containers
        blob: 'var(--radius-blob)', // the one oversized corner (rounded-tl-blob / rounded-br-blob)
      },
      boxShadow: {
        soft: '0 1px 2px rgba(29,41,69,0.05), 0 10px 30px -12px rgba(52,70,110,0.22)',
        lift: '0 2px 6px rgba(29,41,69,0.06), 0 28px 60px -20px rgba(52,70,110,0.35)',
        frost: '0 40px 80px -30px rgba(52,70,110,0.40), 0 12px 32px -18px rgba(52,70,110,0.25)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.7)',
      },
      letterSpacing: { display: '0.32em' },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
      },
      animation: { float: 'float 9s ease-in-out infinite' },
    },
  },
  plugins: [animate],
} satisfies Config;
