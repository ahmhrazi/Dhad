import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';

export const DHAD_EASE = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}

/**
 * Lightweight, compositor-only scroll reveal powered by IntersectionObserver.
 * Kept backward-compatible for all academy portals and respects prefers-reduced-motion.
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

/**
 * Ultra-fine reading progress rail attached to the bottom of the sticky header.
 */
export function ScrollProgressRail({
  className = 'bg-gradient-to-r from-academy-emerald via-academy-gold to-academy-emerald-light',
}: {
  className?: string;
}) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className={`h-[2.5px] w-full origin-left rtl:origin-right pointer-events-none ${className}`}
    />
  );
}

/**
 * Smooth editorial viewport entrance with calibrated cubic-bezier easing.
 */
export function EditorialReveal({
  children,
  delay = 0,
  y = 24,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.72, delay, ease: DHAD_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle scroll-linked parallax frame for full-bleed & editorial photography.
 * Strictly compositor-only (transform: translateY / scale).
 */
export function ParallaxFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  strength = 48,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  strength?: number;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-strength, strength]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1.04, 1.1]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        style={{ y, scale }}
        className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
}

/**
 * Smooth number counter that rolls up once when scrolled into view.
 */
export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  durationMs = 950,
  className = '',
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const from = Math.max(0, value * 0.45);

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (value - from) * eased);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, durationMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/**
 * Pointer-tracking spotlight container (pure CSS vars, zero React re-renders).
 */
export function SpotlightCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`abc-spotlight-card ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Seamless calligraphic ticker showcasing core Arabic pillars and skills.
 * Pauses gently on pointer hover and honors reduced-motion preferences.
 */
export function KineticMarquee({
  items,
  className = '',
  textClassName = 'text-white/95',
  secondaryClassName = 'text-academy-gold/85',
  diamondClassName = 'bg-academy-gold/55',
}: {
  items: { primary: string; secondary?: string }[];
  className?: string;
  textClassName?: string;
  secondaryClassName?: string;
  diamondClassName?: string;
}) {
  const doubled = [...items, ...items, ...items, ...items];
  return (
    <div
      className={`dhad-marquee-wrap relative w-full overflow-hidden select-none ${className}`}
      aria-label="Core Arabic language skills"
    >
      <div className="dhad-marquee-track items-center gap-10 sm:gap-14 pe-10 sm:pe-14">
        {doubled.map((item, idx) => (
          <div key={idx} className="inline-flex items-center gap-4 sm:gap-5 shrink-0">
            <span className={`font-arabic-display text-2xl sm:text-3xl tracking-normal ${textClassName}`}>
              {item.primary}
            </span>
            {item.secondary && (
              <span className={`text-[11px] font-mono uppercase tracking-[0.18em] ${secondaryClassName}`}>
                {item.secondary}
              </span>
            )}
            <span
              aria-hidden="true"
              className={`w-1.5 h-1.5 rotate-45 shrink-0 ms-5 sm:ms-7 ${diamondClassName}`}
            />
          </div>
        ))}
      </div>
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
