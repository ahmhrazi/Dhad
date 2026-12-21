import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}

/**
 * Lightweight, compositor-only scroll reveal powered by IntersectionObserver.
 * Respects prefers-reduced-motion via CSS and never hides content if observers are unavailable.
 */
export function Reveal({ children, delayMs = 0, className = '' }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`gaa-reveal ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

interface InteractiveIconTileProps {
  children: ReactNode;
  tone?: 'emerald' | 'navy' | 'gold' | 'dark-gold';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const TILE_TONE_CLASSES: Record<NonNullable<InteractiveIconTileProps['tone']>, string> = {
  emerald:
    'bg-academy-emerald/10 border-academy-emerald/20 text-academy-emerald group-hover:bg-academy-emerald group-hover:text-white group-hover:border-academy-emerald',
  navy:
    'bg-academy-navy/6 border-academy-navy/12 text-academy-navy group-hover:bg-academy-navy group-hover:text-white group-hover:border-academy-navy',
  gold:
    'bg-academy-gold-soft border-academy-gold/25 text-academy-gold group-hover:bg-academy-gold group-hover:text-white group-hover:border-academy-gold',
  'dark-gold':
    'bg-white/10 border-white/15 text-academy-gold group-hover:bg-academy-gold group-hover:text-academy-navy group-hover:border-academy-gold',
};

const TILE_SIZE_CLASSES: Record<NonNullable<InteractiveIconTileProps['size']>, string> = {
  sm: 'w-9 h-9 rounded-[10px]',
  md: 'w-11 h-11 rounded-[12px]',
  lg: 'w-12 h-12 rounded-[14px]',
};

/**
 * Tactile academic icon tile that responds smoothly when its parent `.group` is hovered.
 */
export function InteractiveIconTile({
  children,
  tone = 'emerald',
  size = 'md',
  className = '',
}: InteractiveIconTileProps) {
  return (
    <div
      className={`gaa-icon-tile shrink-0 border flex items-center justify-center ${TILE_SIZE_CLASSES[size]} ${TILE_TONE_CLASSES[tone]} ${className}`}
      aria-hidden="true"
    >
      {children}
    </div>
  );
}
