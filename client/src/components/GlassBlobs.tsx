import { useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Decorative liquid-chrome / glass blob (inline SVG gradients, no images). Purely decorative:
 * aria-hidden, pointer-events-none, hidden on small screens.
 */
export function ChromeBlob({ className, variant = 0 }: { className?: string; variant?: 0 | 1 | 2 }) {
  const id = useId().replace(/:/g, '');
  const paths = [
    'M118 22c38-12 78 14 86 54 8 38-20 58-14 92 6 38-30 70-70 62-34-7-44-40-74-52C14 166-6 128 12 92 30 58 78 34 118 22Z',
    'M60 30c34-30 92-26 120 8 22 27 6 58 18 88 13 32-6 70-44 76-30 5-50-20-80-22-34-2-62-30-56-66 5-30 18-62 42-84Z',
    'M100 12c46 0 86 30 92 72 5 34-26 46-28 80-2 32-38 52-72 44-32-8-38-40-62-56C6 136 0 98 18 66 36 34 62 12 100 12Z',
  ];
  return (
    <svg viewBox="0 0 220 240" aria-hidden focusable="false" className={cn('pointer-events-none absolute hidden select-none md:block', className)}>
      <defs>
        <linearGradient id={`${id}-chrome`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.22" stopColor="#C3CDDC" />
          <stop offset="0.45" stopColor="#6D7C98" />
          <stop offset="0.6" stopColor="#E6EBF3" />
          <stop offset="0.8" stopColor="#8796B1" />
          <stop offset="1" stopColor="#F4F7FB" />
        </linearGradient>
        <radialGradient id={`${id}-shine`} cx="0.32" cy="0.26" r="0.4">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-tint`} cx="0.7" cy="0.75" r="0.5">
          <stop offset="0" stopColor="#7F86E0" stopOpacity="0.35" />
          <stop offset="1" stopColor="#7F86E0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={paths[variant]} fill={`url(#${id}-chrome)`} />
      <path d={paths[variant]} fill={`url(#${id}-tint)`} />
      <path d={paths[variant]} fill={`url(#${id}-shine)`} />
    </svg>
  );
}
