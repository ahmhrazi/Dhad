import type { ReactNode } from 'react';

export type AlmCharacter = 'alif' | 'lam' | 'meem';

interface AlmMascotProps {
  character: AlmCharacter;
  size?: number;
  className?: string;
  bounce?: boolean;
  palette?: 'brand' | 'playground';
}

const MASCOT_PALETTES = {
  brand: {
    alif: '#3E6B36',
    alifFoot: '#2C5026',
    alifSheen: '#E6F2E8',
    lam: '#E6BE29',
    meem: '#86C770',
    meemHole: '#FAFAFA',
    eye: '#263024',
    cheek: '#FF853C',
  },
  playground: {
    alif: '#2F5D46',
    alifFoot: '#244937',
    alifSheen: '#E5EFE8',
    lam: '#D9A81F',
    meem: '#F27A5E',
    meemHole: '#FAF3DF',
    eye: '#1F2D27',
    cheek: '#F27A5E',
  },
} as const;

/**
 * Approved Arabic Best Class Letter Playground mascots:
 * - Alif (ا) — Sage Green (the Friend)
 * - Lam (ل) — Golden Mustard (the Helper)
 * - Meem (م) — Coral Pop (the Explorer)
 * Friendly eyes, smile, small arms/feet, white sticker outline, soft shadow.
 */
export function AlmMascot({
  character,
  size = 80,
  className = '',
  bounce = false,
  palette = 'brand',
}: AlmMascotProps) {
  const c = MASCOT_PALETTES[palette];
  const height = Math.round(size * 1.18);
  const floatClass = bounce ? 'gaa-float-slow' : '';

  if (character === 'alif') {
    return (
      <svg
        width={size}
        height={height}
        viewBox="0 0 110 130"
        fill="none"
        role="img"
        aria-label="Alif (ا) — the Friend"
        className={`shrink-0 select-none ${floatClass} ${className}`}
        style={{ filter: 'drop-shadow(0 6px 0 rgba(35,64,58,0.12))' }}
      >
        {/* Left waving arm */}
        <path d="M35 66 Q18 54 15 39" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
        <path d="M35 66 Q18 54 15 39" stroke={c.alif} strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="15" cy="39" r="5" fill={c.alif} stroke="#FFFFFF" strokeWidth="2.5" />
        {/* Right arm */}
        <path d="M72 68 Q89 58 93 45" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
        <path d="M72 68 Q89 58 93 45" stroke={c.alif} strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="93" cy="45" r="5" fill={c.alif} stroke="#FFFFFF" strokeWidth="2.5" />
        {/* Little feet */}
        <path d="M46 104 L42 117 L34 117" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M46 104 L42 117 L34 117" stroke={c.alifFoot} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M62 104 L67 117 L75 117" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M62 104 L67 117 L75 117" stroke={c.alifFoot} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Main Alif body (white sticker outline) */}
        <rect x="33" y="14" width="42" height="92" rx="20" fill={c.alif} stroke="#FFFFFF" strokeWidth="8" />
        <rect x="33" y="14" width="42" height="92" rx="20" fill={c.alif} />
        {/* Top sheen */}
        <rect x="41" y="21" width="7" height="22" rx="3.5" fill={c.alifSheen} opacity="0.32" />
        {/* Expressive eyes */}
        <ellipse cx="47" cy="46" rx="5.5" ry="7" fill="#FFFFFF" />
        <ellipse cx="62" cy="46" rx="5.5" ry="7" fill="#FFFFFF" />
        <circle cx="48.5" cy="47.5" r="3" fill={c.eye} />
        <circle cx="63.5" cy="47.5" r="3" fill={c.eye} />
        <circle cx="47.5" cy="45.5" r="1.2" fill="#FFFFFF" />
        <circle cx="62.5" cy="45.5" r="1.2" fill="#FFFFFF" />
        {/* Rosy cheeks */}
        <circle cx="41" cy="56" r="3.5" fill={c.cheek} opacity="0.45" />
        <circle cx="68" cy="56" r="3.5" fill={c.cheek} opacity="0.45" />
        {/* Warm smile */}
        <path d="M47 59 Q54.5 67 62 59" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (character === 'lam') {
    return (
      <svg
        width={size}
        height={height}
        viewBox="0 0 116 130"
        fill="none"
        role="img"
        aria-label="Lam (ل) — the Helper"
        className={`shrink-0 select-none ${floatClass} ${className}`}
        style={{ filter: 'drop-shadow(0 6px 0 rgba(35,64,58,0.12))' }}
      >
        {/* Waving arms */}
        <path d="M56 54 Q39 42 33 28" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
        <path d="M56 54 Q39 42 33 28" stroke={c.lam} strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="33" cy="28" r="5" fill={c.lam} stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M88 52 Q103 40 105 27" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
        <path d="M88 52 Q103 40 105 27" stroke={c.lam} strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="105" cy="27" r="5" fill={c.lam} stroke="#FFFFFF" strokeWidth="2.5" />
        {/* Little feet */}
        <path d="M40 102 L34 117 L26 117" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M40 102 L34 117 L26 117" stroke={c.eye} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M68 102 L74 117 L82 117" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M68 102 L74 117 L82 117" stroke={c.eye} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Lam curved letter stroke with sticker outline */}
        <path
          d="M74 20 V74 C74 96 58 104 42 104 C26 104 18 93 18 79"
          stroke="#FFFFFF"
          strokeWidth="40"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M74 20 V74 C74 96 58 104 42 104 C26 104 18 93 18 79"
          stroke={c.lam}
          strokeWidth="26"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Eyes */}
        <ellipse cx="66" cy="40" rx="5.2" ry="6.5" fill="#FFFFFF" />
        <ellipse cx="81" cy="40" rx="5.2" ry="6.5" fill="#FFFFFF" />
        <circle cx="67" cy="41.5" r="2.8" fill={c.eye} />
        <circle cx="82" cy="41.5" r="2.8" fill={c.eye} />
        <circle cx="66" cy="39.5" r="1.1" fill="#FFFFFF" />
        <circle cx="81" cy="39.5" r="1.1" fill="#FFFFFF" />
        {/* Smile */}
        <path d="M66 52 Q73.5 59 81 52" stroke={c.eye} strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* Subtle blush */}
        <circle cx="60" cy="49" r="3" fill={c.cheek} opacity="0.4" />
        <circle cx="87" cy="49" r="3" fill={c.cheek} opacity="0.4" />
      </svg>
    );
  }

  // Meem (م) — Explorer
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 116 130"
      fill="none"
      role="img"
      aria-label="Meem (م) — the Explorer"
      className={`shrink-0 select-none ${floatClass} ${className}`}
      style={{ filter: 'drop-shadow(0 6px 0 rgba(35,64,58,0.12))' }}
    >
      {/* Waving arms */}
      <path d="M34 52 Q16 40 14 25" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
      <path d="M34 52 Q16 40 14 25" stroke={c.meem} strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="14" cy="25" r="5" fill={c.meem} stroke="#FFFFFF" strokeWidth="2.5" />
      <path d="M88 54 Q103 44 106 32" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
      <path d="M88 54 Q103 44 106 32" stroke={c.meem} strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="106" cy="32" r="5" fill={c.meem} stroke="#FFFFFF" strokeWidth="2.5" />
      {/* Little feet */}
      <path d="M48 92 L46 116 L38 116" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M48 92 L46 116 L38 116" stroke={c.eye} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M74 96 L79 116 L87 116" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M74 96 L79 116 L87 116" stroke={c.eye} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Meem rounded loop + descending tail (white sticker outline) */}
      <path
        d="M36 92 V56 C36 37 50 24 68 24 C85 24 96 36 96 52 C96 68 84 78 68 78 H36"
        stroke="#FFFFFF"
        strokeWidth="36"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M36 92 V56 C36 37 50 24 68 24 C85 24 96 36 96 52 C96 68 84 78 68 78 H36"
        stroke={c.meem}
        strokeWidth="22"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Inner hole highlight */}
      <circle cx="67" cy="51" r="10" fill={c.meemHole} />
      {/* Friendly eyes on top arch */}
      <ellipse cx="60" cy="36" rx="5" ry="6" fill="#FFFFFF" />
      <ellipse cx="75" cy="36" rx="5" ry="6" fill="#FFFFFF" />
      <circle cx="61.5" cy="37" r="2.7" fill={c.eye} />
      <circle cx="76.5" cy="37" r="2.7" fill={c.eye} />
      <circle cx="60.5" cy="35" r="1" fill="#FFFFFF" />
      <circle cx="75.5" cy="35" r="1" fill="#FFFFFF" />
      {/* Smile */}
      <path d="M60 49 Q67.5 55 75 49" stroke={c.eye} strokeWidth="2.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * Compact trio of Alif (ا), Lam (ل), and Meem (م) mascot stickers.
 */
export function AlmMascotTrio({
  size = 56,
  className = '',
  bounce = true,
  palette = 'brand',
}: {
  size?: number;
  className?: string;
  bounce?: boolean;
  palette?: 'brand' | 'playground';
}) {
  return (
    <div
      className={`inline-flex items-end justify-center gap-1 sm:gap-2 ${className}`}
      aria-label="Arabic Best Class Letter Mascots: Alif, Lam, Meem"
    >
      <AlmMascot character="alif" size={size} bounce={bounce} palette={palette} />
      <AlmMascot
        character="lam"
        size={Math.round(size * 0.96)}
        bounce={bounce}
        palette={palette}
        className="mb-1"
      />
      <AlmMascot character="meem" size={Math.round(size * 0.94)} bounce={bounce} palette={palette} />
    </div>
  );
}

/**
 * Subtle wavy section divider from the Arabic Best Class Letter Playground board.
 */
export function AlmWaveDivider({
  fill = '#FAFAFA',
  className = '',
  flip = false,
}: {
  fill?: string;
  className?: string;
  flip?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none pointer-events-none ${
        flip ? 'rotate-180' : ''
      } ${className}`}
    >
      <svg viewBox="0 0 1440 48" fill="none" className="w-full h-7 sm:h-10 block" preserveAspectRatio="none">
        <path
          d="M0 24 C180 48 360 0 540 24 C720 48 900 0 1080 24 C1260 48 1350 12 1440 24 V48 H0 V24 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

/**
 * Approved tinted rounded blob container for icons.
 */
export function AlmIconBlob({
  tone = 'green',
  size = 'md',
  children,
  className = '',
}: {
  tone?: 'green' | 'gold' | 'coral' | 'teal';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  className?: string;
}) {
  const tones = {
    green: 'bg-alm-green-tint text-alm-green',
    gold: 'bg-alm-gold-tint text-alm-ink',
    coral: 'bg-alm-coral-tint text-alm-coral',
    teal: 'bg-alm-teal-tint text-alm-teal',
  };
  const sizes = {
    sm: 'w-9 h-9 rounded-[12px]',
    md: 'w-11 h-11 rounded-[16px]',
    lg: 'w-13 h-13 rounded-[18px]',
  };
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${tones[tone]} ${sizes[size]} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Section 09: Die-cut round reward sticker badge (Sage Green / Golden Mustard / Teal Play / Coral Pop).
 */
export function AlmRewardBadge({
  tone = 'sage',
  topText,
  valueText,
  bottomText,
  size = 'md',
  className = '',
}: {
  tone?: 'sage' | 'gold' | 'teal' | 'coral';
  topText?: string;
  valueText: string;
  bottomText?: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const toneClasses = {
    sage: 'bg-[#2F5D46] text-white',
    gold: 'bg-[#D9A81F] text-[#1F2D27]',
    teal: 'bg-[#2A9D8F] text-white',
    coral: 'bg-[#F27A5E] text-white',
  };
  const dim = size === 'sm' ? 'w-20 h-20' : 'w-24 h-24 sm:w-[104px] sm:h-[104px]';
  return (
    <div
      className={`play-badge-sticker ${dim} ${toneClasses[tone]} flex flex-col items-center justify-center text-center px-2 select-none shrink-0 ${className}`}
    >
      {topText && (
        <span className="text-[9px] font-extrabold uppercase tracking-wider opacity-85 leading-none truncate max-w-[82%]">
          {topText}
        </span>
      )}
      <span className="font-display-editorial text-lg sm:text-xl font-extrabold leading-tight tabular-nums mt-0.5">
        {valueText}
      </span>
      {bottomText && (
        <span className="text-[9px] sm:text-[10px] font-bold leading-tight opacity-90 truncate max-w-[84%] mt-0.5">
          {bottomText}
        </span>
      )}
    </div>
  );
}

/**
 * Section 05 & 06: Smiling Arabic letter medallion used in lesson hero cards & flashcards.
 */
export function AlmLetterFace({
  letter,
  tone = 'teal',
  size = 'md',
  className = '',
}: {
  letter: string;
  tone?: 'sage' | 'gold' | 'coral' | 'teal';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const bg = {
    sage: 'bg-[#2F5D46]',
    gold: 'bg-[#D9A81F]',
    coral: 'bg-[#F27A5E]',
    teal: 'bg-[#2A9D8F]',
  }[tone];
  const dims = {
    sm: 'w-11 h-11 text-2xl',
    md: 'w-16 h-16 text-4xl',
    lg: 'w-22 h-22 text-5xl',
  }[size];
  const eyeColor = tone === 'gold' ? '#1F2D27' : '#263024';

  return (
    <div
      aria-hidden="true"
      className={`relative ${dims} ${bg} rounded-[24%] border-[3px] border-white shadow-[0_4px_0_rgba(31,45,39,0.14)] flex flex-col items-center justify-center shrink-0 select-none ${className}`}
    >
      <div className="flex items-center gap-1.5 -mt-1 mb-0.5">
        <span className="w-2.5 h-2.5 rounded-full bg-white flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: eyeColor }} />
        </span>
        <span className="w-2.5 h-2.5 rounded-full bg-white flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: eyeColor }} />
        </span>
      </div>
      <span
        className={`font-arabic-display font-extrabold leading-none -mt-1 ${
          tone === 'gold' ? 'text-[#1F2D27]' : 'text-white'
        }`}
      >
        {letter}
      </span>
    </div>
  );
}

