import hoopoeWave from '@/src/assets/images/hoopoe_yemen_sanaani_3d_1798668385699.jpg';
import hoopoeCelebrate from '@/src/assets/images/hoopoe_yemen_celebrate_1798668662253.jpg';
import hoopoeHero from '@/src/assets/images/hoopoe_yemen_hero_scene_1798668662468.jpg';
import hoopoeReading from '@/src/assets/images/hoopoe_yemen_reading_scene_1798668663025.jpg';

export type DhadMascotSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type DhadMascotVariant = 'wave' | 'celebrate' | 'hero' | 'reading';

const SIZE_CLASSES: Record<DhadMascotSize, string> = {
  xs: 'w-11 h-11',
  sm: 'w-16 h-16',
  md: 'w-24 h-24',
  lg: 'w-32 h-32',
  xl: 'w-40 h-40 sm:w-48 sm:h-48',
};

const VARIANT_SRC: Record<DhadMascotVariant, string> = {
  wave: hoopoeWave,
  celebrate: hoopoeCelebrate,
  hero: hoopoeHero,
  reading: hoopoeReading,
};

interface DhadMascotProps {
  size?: DhadMascotSize;
  variant?: DhadMascotVariant;
  alt?: string;
  /** Place inside a warm cream rounded frame (ideal on dark or photo surfaces). */
  framed?: boolean;
  /** Subtle gentle floating animation for welcome and hero moments. */
  floating?: boolean;
  className?: string;
}

/**
 * Official Arabic Best Class mascot avatar — the authentic Yemeni Sana'ani Hoopoe (الهدهد اليمني).
 * Uses mix-blend-multiply on light/cream backgrounds for 'wave' and 'celebrate'
 * cutout poses so the mascot sits seamlessly on the page surface.
 */
export function DhadMascot({
  size = 'md',
  variant = 'wave',
  alt = 'Arabic Best Class official mascot — Yemeni Sanaani Hoopoe',
  framed = false,
  floating = false,
  className = '',
}: DhadMascotProps) {
  const src = VARIANT_SRC[variant];
  const isCutout = variant === 'wave' || variant === 'celebrate';
  const sizeClass = SIZE_CLASSES[size];
  const floatClass = floating ? 'gaa-float-slow' : '';

  if (framed) {
    return (
      <div
        className={`${sizeClass} ${floatClass} rounded-[26%] bg-alm-cream border-[3px] border-alm-ivory ${
          isCutout ? 'p-1' : 'p-0'
        } shadow-[0_6px_0_rgba(35,64,58,0.10)] flex items-center justify-center overflow-hidden shrink-0 ${className}`}
      >
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          className={`w-full h-full ${
            isCutout ? 'object-contain mix-blend-multiply scale-[1.08]' : 'object-cover'
          } select-none pointer-events-none`}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`${sizeClass} ${floatClass} ${
        isCutout ? 'object-contain mix-blend-multiply' : 'object-cover rounded-[24%]'
      } select-none shrink-0 ${className}`}
    />
  );
}

interface DhadMascotBannerProps {
  message: string;
  caption?: string;
  size?: DhadMascotSize;
  variant?: DhadMascotVariant;
  className?: string;
}

/**
 * Playful companion card featuring the official Arabic Best Class Yemeni Hoopoe and a warm speech bubble.
 */
export function DhadMascotBanner({
  message,
  caption,
  size = 'md',
  variant = 'wave',
  className = '',
}: DhadMascotBannerProps) {
  return (
    <div
      className={`flex items-center gap-4 bg-alm-cream border-2 border-alm-green-tint rounded-[28px] px-4 py-3.5 shadow-[var(--alm-shadow-card)] ${className}`}
    >
      <DhadMascot size={size} variant={variant} framed floating />
      <div className="min-w-0 space-y-1">
        <p className="text-sm sm:text-base font-bold text-alm-ink leading-snug">{message}</p>
        {caption && <p className="text-xs sm:text-sm text-alm-muted leading-relaxed">{caption}</p>}
      </div>
    </div>
  );
}
