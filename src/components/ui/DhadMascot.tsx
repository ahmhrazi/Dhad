import dhadFennecWave from '@/src/assets/images/dhad_mascot_fennec_1797886847382.jpg';
import dhadFennecCelebrate from '@/src/assets/images/fennec_celebrate_1797887348042.jpg';
import dhadFennecHero from '@/src/assets/images/fennec_hero_scene_1797887348898.jpg';
import dhadFennecReading from '@/src/assets/images/fennec_kids_learning_1797887349201.jpg';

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
  wave: dhadFennecWave,
  celebrate: dhadFennecCelebrate,
  hero: dhadFennecHero,
  reading: dhadFennecReading,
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
 * Official Dhad (ضَاد) mascot avatar — the friendly Desert Fennec Fox.
 * Uses mix-blend-multiply on light/cream backgrounds for 'wave' and 'celebrate'
 * cutout poses so the mascot sits seamlessly on the page surface.
 */
export function DhadMascot({
  size = 'md',
  variant = 'wave',
  alt = 'Dhad official mascot — friendly desert fennec fox',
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
        className={`${sizeClass} ${floatClass} rounded-[26%] bg-[#FFFDF8] border-2 border-[#F0E6CE] ${
          isCutout ? 'p-1' : 'p-0'
        } shadow-[0_6px_18px_rgba(20,36,58,0.12)] flex items-center justify-center overflow-hidden shrink-0 ${className}`}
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
 * Playful companion card featuring the official Dhad fox and a warm speech bubble.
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
      className={`flex items-center gap-4 bg-gradient-to-r from-[#FFF8E6] via-white to-[#E4F6F1] border-2 border-[#EFE4C8] rounded-[24px] px-4 py-3.5 shadow-[var(--shadow-soft)] ${className}`}
    >
      <DhadMascot size={size} variant={variant} framed floating />
      <div className="min-w-0 space-y-1">
        <p className="text-sm sm:text-base font-semibold text-academy-navy leading-snug">{message}</p>
        {caption && <p className="text-xs sm:text-sm text-academy-muted leading-relaxed">{caption}</p>}
      </div>
    </div>
  );
}
