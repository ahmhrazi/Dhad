import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Headphones, PenLine, Volume2 } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { DhadMascot } from '@/src/components/ui/DhadMascot';
import { DHAD_EASE, EditorialReveal } from '@/src/components/ui/MotionPrimitives';
import { ArabicTracingCanvas } from '@/src/components/public/ArabicTracingCanvas';

interface LetterTile {
  id: string;
  letter: string;
  letterNameAr: string;
  letterNameEn: string;
  wordAr: string;
  translit: string;
  meaningEn: string;
  meaningAr: string;
  accentHex: string;
}

const LETTERS: LetterTile[] = [
  {
    id: 'dad',
    letter: 'ض',
    letterNameAr: 'ضَاد',
    letterNameEn: 'Dhad',
    wordAr: 'ضِفْدَع',
    translit: 'Difdaʿ',
    meaningEn: 'Frog',
    meaningAr: 'لغة الضاد · ضفدع',
    accentHex: '#138572',
  },
  {
    id: 'alif',
    letter: 'أ',
    letterNameAr: 'أَلِف',
    letterNameEn: 'Alif',
    wordAr: 'أَرْنَب',
    translit: 'Arnab',
    meaningEn: 'Rabbit',
    meaningAr: 'أرنب',
    accentHex: '#C9973E',
  },
  {
    id: 'ba',
    letter: 'ب',
    letterNameAr: 'بَاء',
    letterNameEn: 'Baa',
    wordAr: 'بَطَّة',
    translit: 'Baṭṭa',
    meaningEn: 'Duck',
    meaningAr: 'بطة',
    accentHex: '#256B9A',
  },
  {
    id: 'ta',
    letter: 'ت',
    letterNameAr: 'تَاء',
    letterNameEn: 'Taa',
    wordAr: 'تُفَّاح',
    translit: 'Tuffāḥ',
    meaningEn: 'Apple',
    meaningAr: 'تفاح',
    accentHex: '#B84A39',
  },
  {
    id: 'jim',
    letter: 'ج',
    letterNameAr: 'جِيم',
    letterNameEn: 'Jeem',
    wordAr: 'جَمَل',
    translit: 'Jamal',
    meaningEn: 'Camel',
    meaningAr: 'جمل',
    accentHex: '#B06A23',
  },
  {
    id: 'shin',
    letter: 'ش',
    letterNameAr: 'شِين',
    letterNameEn: 'Sheen',
    wordAr: 'شَمْس',
    translit: 'Shams',
    meaningEn: 'Sun',
    meaningAr: 'شمس',
    accentHex: '#A67C13',
  },
  {
    id: 'qaf',
    letter: 'ق',
    letterNameAr: 'قَاف',
    letterNameEn: 'Qaaf',
    wordAr: 'قَمَر',
    translit: 'Qamar',
    meaningEn: 'Moon',
    meaningAr: 'قمر',
    accentHex: '#2E4074',
  },
  {
    id: 'nun',
    letter: 'ن',
    letterNameAr: 'نُون',
    letterNameEn: 'Noon',
    wordAr: 'نَجْمَة',
    translit: 'Najma',
    meaningEn: 'Star',
    meaningAr: 'نجمة',
    accentHex: '#5A3A86',
  },
];

function speakArabicPhrase(text: string, rate: number, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ar-SA';
    utter.rate = rate;
    utter.onend = () => onEnd?.();
    utter.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utter);
  } catch {
    onEnd?.();
  }
}

export function ArabicLetterPlayground() {
  const { lang } = useI18n();
  const [active, setActive] = useState<LetterTile>(LETTERS[0]);
  const [stageMode, setStageMode] = useState<'listen' | 'trace'>('trace');
  const [speechSpeed, setSpeechSpeed] = useState<'slow' | 'normal'>('normal');
  const [speaking, setSpeaking] = useState(false);
  const [tracedCelebration, setTracedCelebration] = useState(0);

  const playTileAudio = useCallback(
    (tile: LetterTile, speed: 'slow' | 'normal' = speechSpeed) => {
      const rate = speed === 'slow' ? 0.55 : 0.86;
      setSpeaking(true);
      speakArabicPhrase(`${tile.letterNameAr}. ${tile.wordAr}`, rate, () => setSpeaking(false));
      window.setTimeout(() => setSpeaking(false), speed === 'slow' ? 3600 : 2600);
    },
    [speechSpeed]
  );

  const handleSelect = (tile: LetterTile) => {
    setActive(tile);
    playTileAudio(tile);
  };

  const handleTraceProgress = useCallback((hasStrokes: boolean, count: number) => {
    if (hasStrokes && count === 1) {
      setTracedCelebration((k) => k + 1);
    }
  }, []);

  return (
    <section
      aria-label={lang === 'ar' ? 'مختبر الحروف والخط العربي' : 'Arabic Phonetics & Tracing Studio'}
      className="relative py-20 sm:py-28 bg-[#F6F1E6] border-b border-academy-border overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <EditorialReveal className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left / Start: Interactive Spotlight Stage (Listen + Live Trace) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative bg-academy-surface border border-academy-border rounded-[28px] p-6 sm:p-8 shadow-[0_20px_50px_rgba(20,36,58,0.06)] flex flex-col items-center text-center overflow-hidden">
              <div
                aria-hidden="true"
                className="w-full h-1 absolute top-0 inset-x-0 transition-colors duration-500"
                style={{ backgroundColor: active.accentHex }}
              />

              {/* Header row: Mode Switcher + Index */}
              <div className="w-full flex items-center justify-between gap-2 mb-4">
                <div
                  role="tablist"
                  aria-label="Studio mode"
                  className="inline-flex items-center p-0.5 rounded-full bg-academy-surface-muted border border-academy-border"
                >
                  {(
                    [
                      {
                        id: 'trace' as const,
                        icon: <PenLine className="w-3 h-3" />,
                        label: lang === 'ar' ? 'تتبّع ورسم' : 'Trace',
                      },
                      {
                        id: 'listen' as const,
                        icon: <Headphones className="w-3 h-3" />,
                        label: lang === 'ar' ? 'استماع' : 'Listen',
                      },
                    ]
                  ).map((item) => {
                    const isMode = stageMode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isMode}
                        onClick={() => setStageMode(item.id)}
                        className={`relative px-3 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isMode ? 'text-white' : 'text-academy-muted hover:text-academy-navy'
                        }`}
                      >
                        {isMode && (
                          <motion.span
                            layoutId="dhad-studio-mode-pill"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute inset-0 rounded-full bg-academy-navy"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          {item.icon}
                          <span>{item.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <span className="text-[11px] font-mono tabular-nums tracking-[0.12em] text-academy-subtle">
                  {String(LETTERS.findIndex((l) => l.id === active.id) + 1).padStart(2, '0')} /{' '}
                  {String(LETTERS.length).padStart(2, '0')}
                </span>
              </div>

              {/* Interactive Display / Tracing Pad */}
              <div className="w-full my-1">
                <AnimatePresence mode="wait">
                  {stageMode === 'listen' ? (
                    <motion.div
                      key={`listen-${active.id}`}
                      initial={{ opacity: 0, scale: 0.82, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: -10 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className="h-44 sm:h-52 w-full flex items-center justify-center rounded-[20px] bg-[#FCF9F2] border border-academy-border"
                    >
                      <span
                        className="font-arabic-display text-[128px] sm:text-[152px] leading-none select-none"
                        style={{ color: active.accentHex }}
                      >
                        {active.letter}
                      </span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`trace-${active.id}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25, ease: DHAD_EASE }}
                    >
                      <ArabicTracingCanvas
                        letter={active.letter}
                        accentHex={active.accentHex}
                        onProgress={handleTraceProgress}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Active Word & Meaning */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${active.id}-meta`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.24, ease: DHAD_EASE }}
                  className="space-y-1 py-4 border-b border-academy-border w-full"
                >
                  <div className="font-arabic-display text-3xl text-academy-navy leading-tight">
                    {active.wordAr}
                  </div>
                  <div className="text-xs sm:text-sm text-academy-muted">
                    <span className="font-semibold text-academy-navy">{active.letterNameAr}</span>
                    <span className="mx-2 text-academy-border-strong">·</span>
                    <span>
                      {lang === 'ar' ? active.meaningAr : `${active.translit} — ${active.meaningEn}`}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Audio Speed Toggle + Listen Button */}
              <div className="w-full pt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <DhadMascot
                    key={`${active.id}-${tracedCelebration}`}
                    size="xs"
                    variant="celebrate"
                    className="w-10 h-10 gaa-pop-once"
                  />
                  <div
                    role="group"
                    aria-label={lang === 'ar' ? 'سرعة النطق' : 'Playback speed'}
                    className="inline-flex items-center rounded-full bg-academy-surface-muted border border-academy-border p-0.5 text-[11px] font-medium"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSpeechSpeed('slow');
                        playTileAudio(active, 'slow');
                      }}
                      className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                        speechSpeed === 'slow'
                          ? 'bg-academy-surface text-academy-navy font-semibold shadow-sm'
                          : 'text-academy-subtle hover:text-academy-navy'
                      }`}
                    >
                      {lang === 'ar' ? 'بطيء' : 'Slow'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSpeechSpeed('normal');
                        playTileAudio(active, 'normal');
                      }}
                      className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                        speechSpeed === 'normal'
                          ? 'bg-academy-surface text-academy-navy font-semibold shadow-sm'
                          : 'text-academy-subtle hover:text-academy-navy'
                      }`}
                    >
                      {lang === 'ar' ? 'عادي' : 'Normal'}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => playTileAudio(active)}
                  aria-label={lang === 'ar' ? 'استمع مرة أخرى' : 'Listen again'}
                  className="relative inline-flex items-center gap-2 rounded-full bg-academy-navy hover:bg-academy-emerald text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  {speaking && (
                    <span
                      aria-hidden="true"
                      className="dhad-ripple absolute inset-0 rounded-full border-2 border-academy-emerald pointer-events-none"
                    />
                  )}
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'استمع' : 'Listen'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right / End: Editorial Copy + Tactile Architectural Keys */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4 max-w-xl">
              <div className="flex items-center gap-3 text-xs font-semibold text-academy-emerald">
                <span className="w-7 h-px bg-academy-emerald" aria-hidden="true" />
                <span>
                  {lang === 'ar'
                    ? 'مختبر النطق والخط التفاعلي'
                    : 'Interactive Phonetics & Tracing Studio'}
                </span>
              </div>

              <h2 className="font-display-editorial text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-academy-navy leading-[1.18]">
                {lang === 'ar'
                  ? 'ارسم الحرف بيدك، واسمع نطقه بالسرعة المناسبة'
                  : 'Trace every curve. Hear Arabic at your pace.'}
              </h2>

              <p className="text-sm sm:text-base text-academy-muted leading-relaxed">
                {lang === 'ar'
                  ? 'اختر أي حرف لتجربة تتبّع شكله على سطور الخط العربي بإصبعك أو الفأرة، واستمع إلى نطقه بالسرعة البطيئة لتثبيت مخارج الحروف للأطفال.'
                  : 'Select any letter to trace its classic calligraphic outline on guided baselines, and toggle between slow and natural native pronunciation.'}
              </p>
            </div>

            {/* Minimalist Tactile Keys Grid */}
            <div className="grid grid-cols-4 gap-3 sm:gap-4 max-w-2xl">
              {LETTERS.map((tile) => {
                const isSelected = active.id === tile.id;
                return (
                  <motion.button
                    key={tile.id}
                    type="button"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.96, y: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    onClick={() => handleSelect(tile)}
                    aria-label={`${tile.letterNameEn} — ${tile.meaningEn}`}
                    className={`relative aspect-square rounded-[20px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-academy-navy text-white shadow-[0_14px_28px_rgba(20,36,58,0.18)]'
                        : 'bg-academy-surface border border-academy-border text-academy-navy hover:border-academy-navy/30'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="dhad-letter-active-ring"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-[20px] ring-2 ring-academy-gold/75 ring-offset-2 ring-offset-[#F6F1E6] pointer-events-none"
                      />
                    )}
                    <span
                      className="font-arabic-display text-4xl sm:text-5xl leading-none"
                      style={{ color: isSelected ? '#FFFFFF' : tile.accentHex }}
                    >
                      {tile.letter}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        isSelected ? 'text-white/80' : 'text-academy-subtle'
                      }`}
                    >
                      {lang === 'ar' ? tile.wordAr : tile.meaningEn}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}
