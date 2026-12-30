import { useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  BookOpen,
  BrickWall,
  CalendarDays,
  CheckCircle2,
  CircleDot,
  Coins,
  Ear,
  Eye,
  Fish,
  Footprints,
  Hand,
  Image as ImageIcon,
  Languages,
  Lock,
  Plane,
  RotateCcw,
  Route,
  Scale,
  Signpost,
  Snowflake,
  Sparkles,
  TrainFront,
  User,
  Users,
  Volume2,
  BookMarked,
} from 'lucide-react';
import type {
  BlendingGlyph,
  TextbookLessonData,
  WordBuildExercise,
  WordSplitExercise,
} from '@/src/data/textbookLessons';
import { ArabicAudioButton } from '@/src/components/ui/AcademyUI';
import { playArabicSpeech } from '@/src/lib/arabicTts';

function normalizeArabicInput(raw: string): string {
  return raw
    .trim()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'أ')
    .replace(/\s+/g, '');
}

function normalizeSplitInput(raw: string): string[] {
  return raw
    .trim()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'أ')
    .split(/[\s+\-،,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function CustomWordGlyph({ glyph }: { glyph: BlendingGlyph }) {
  if (glyph === 'thobe') {
    return (
      <svg
        viewBox="0 0 88 88"
        className="w-16 h-16"
        aria-hidden="true"
        fill="none"
      >
        <path
          d="M32 16 L44 22 L56 16 L70 28 L63 40 L56 36 L58 74 L30 74 L32 36 L25 40 L18 28 Z"
          fill="#FFFDF6"
          stroke="#2F5D46"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M44 22 L44 40" stroke="#D9A81F" strokeWidth="3" strokeLinecap="round" />
        <circle cx="44" cy="27" r="1.8" fill="#2F5D46" />
        <circle cx="44" cy="34" r="1.8" fill="#2F5D46" />
      </svg>
    );
  }
  if (glyph === 'cold' || glyph === 'snow') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E3F3F1] border-2 border-[#2A9D8F]/35 flex items-center justify-center text-[#2A9D8F]">
        <Snowflake className="w-10 h-10" strokeWidth={2.2} />
      </div>
    );
  }
  if (glyph === 'hand') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FDEAE4] border-2 border-[#C85337]/30 flex items-center justify-center text-[#C85337]">
        <Hand className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'eye') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E3F3F1] border-2 border-[#2A9D8F]/35 flex items-center justify-center text-[#2F5D46]">
        <Eye className="w-11 h-11" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'year') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FCF1CC] border-2 border-[#D9A81F]/40 flex flex-col items-center justify-center text-[#9A740E] gap-0.5">
        <CalendarDays className="w-8 h-8" strokeWidth={2.1} />
        <span className="text-[11px] font-extrabold leading-none">٣٦٥</span>
      </div>
    );
  }
  if (glyph === 'lock') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FCF1CC] border-2 border-[#D9A81F]/40 flex items-center justify-center text-[#9A740E]">
        <Lock className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'ball') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E3F3F1] border-2 border-[#2A9D8F]/35 flex items-center justify-center text-[#2A9D8F]">
        <CircleDot className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'ear') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FDEAE4] border-2 border-[#C85337]/30 flex items-center justify-center text-[#C85337]">
        <Ear className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'foot') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E6EFE9] border-2 border-[#2F5D46]/30 flex items-center justify-center text-[#2F5D46]">
        <Footprints className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'train') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E3F3F1] border-2 border-[#2A9D8F]/35 flex items-center justify-center text-[#2F5D46]">
        <TrainFront className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'passport') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FDEAE4] border-2 border-[#C85337]/30 flex items-center justify-center text-[#C85337]">
        <BookMarked className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'classroom') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E6EFE9] border-2 border-[#2F5D46]/30 flex items-center justify-center text-[#2F5D46]">
        <Users className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'airport') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E3F3F1] border-2 border-[#2A9D8F]/35 flex items-center justify-center text-[#2A9D8F]">
        <Plane className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'library') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FCF1CC] border-2 border-[#D9A81F]/40 flex items-center justify-center text-[#9A740E]">
        <BookOpen className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'bag') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E6EFE9] border-2 border-[#2F5D46]/30 flex items-center justify-center text-[#2F5D46]">
        <Backpack className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'road') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E6EFE9] border-2 border-[#2F5D46]/30 flex items-center justify-center text-[#2F5D46]">
        <Route className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'street') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FCF1CC] border-2 border-[#D9A81F]/40 flex items-center justify-center text-[#9A740E]">
        <Signpost className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'wall') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FDEAE4] border-2 border-[#C85337]/30 flex items-center justify-center text-[#C85337]">
        <BrickWall className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'dinar') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FCF1CC] border-2 border-[#D9A81F]/40 flex items-center justify-center text-[#9A740E]">
        <Coins className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'letters') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E3F3F1] border-2 border-[#2A9D8F]/35 flex items-center justify-center text-[#2A9D8F]">
        <Languages className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'picture') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FCF1CC] border-2 border-[#D9A81F]/40 flex items-center justify-center text-[#9A740E]">
        <ImageIcon className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'whale') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E3F3F1] border-2 border-[#2A9D8F]/35 flex items-center justify-center text-[#2A9D8F]">
        <Fish className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'perfume') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FDEAE4] border-2 border-[#C85337]/30 flex items-center justify-center text-[#C85337]">
        <Sparkles className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'judge') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E6EFE9] border-2 border-[#2F5D46]/30 flex items-center justify-center text-[#2F5D46]">
        <Scale className="w-10 h-10" strokeWidth={2.1} />
      </div>
    );
  }
  if (glyph === 'body') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#E6EFE9] border-2 border-[#2F5D46]/30 flex items-center justify-center">
        <svg viewBox="0 0 88 88" className="w-16 h-16" aria-hidden="true" fill="none">
          <circle cx="44" cy="18" r="9" fill="#FFFDF6" stroke="#2F5D46" strokeWidth="3" />
          <path
            d="M24 34 L34 30 H54 L64 34 L62 50 L54 46 V74 H47 V54 H41 V74 H34 V46 L26 50 Z"
            fill="#FFFDF6"
            stroke="#2F5D46"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="40" r="2.2" fill="#D9A81F" />
        </svg>
      </div>
    );
  }
  if (glyph === 'board') {
    return (
      <div className="w-20 h-20 rounded-2xl bg-[#FAF3DF] border-2 border-[#D9A81F]/40 flex items-center justify-center">
        <svg viewBox="0 0 88 88" className="w-16 h-16" aria-hidden="true" fill="none">
          <rect x="12" y="18" width="64" height="42" rx="6" fill="#2F5D46" stroke="#8F6339" strokeWidth="4" />
          <path d="M24 34 H64 M24 44 H52" stroke="#FCF1CC" strokeWidth="3" strokeLinecap="round" />
          <path d="M28 60 L22 76 M60 60 L66 76" stroke="#8F6339" strokeWidth="4" strokeLinecap="round" />
          <rect x="34" y="54" width="16" height="4" rx="2" fill="#D9A81F" />
        </svg>
      </div>
    );
  }
  const color =
    glyph === 'ana'
      ? { bg: 'bg-[#E6EFE9]', border: 'border-[#2F5D46]/25', text: 'text-[#2F5D46]' }
      : glyph === 'anta'
      ? { bg: 'bg-[#FCF1CC]', border: 'border-[#D9A81F]/40', text: 'text-[#9A740E]' }
      : { bg: 'bg-[#FDEAE4]', border: 'border-[#F27A5E]/35', text: 'text-[#C85337]' };

  return (
    <div
      className={`w-16 h-16 rounded-2xl ${color.bg} border-2 ${color.border} ${color.text} flex items-center justify-center`}
    >
      <User className="w-8 h-8" strokeWidth={2.3} />
    </div>
  );
}

function ExerciseMedia({
  image,
  imageZoom,
  glyph,
  alt,
  size = 'md',
}: {
  image?: string;
  imageZoom?: boolean;
  glyph?: BlendingGlyph;
  alt: string;
  size?: 'md' | 'lg';
}) {
  if (image) {
    const sizeClass =
      size === 'lg'
        ? 'w-28 sm:w-32 md:w-36 aspect-square'
        : 'w-20 sm:w-24 aspect-square';
    return (
      <div
        className={`${sizeClass} rounded-2xl overflow-hidden bg-[#FAF3DF] border border-[#EDE2C8] shrink-0 mx-auto`}
      >
        <img
          src={image}
          alt={alt}
          className={`w-full h-full ${imageZoom ? 'object-cover scale-[1.4]' : 'object-contain'}`}
          loading="lazy"
        />
      </div>
    );
  }
  if (glyph) {
    return (
      <div className="flex items-center justify-center mx-auto">
        <CustomWordGlyph glyph={glyph} />
      </div>
    );
  }
  return null;
}

interface TextbookStudySectionsProps {
  data: TextbookLessonData;
  lang: 'en' | 'ar';
  audioRate: number;
}

export function TextbookStudySections({
  data,
  lang,
  audioRate,
}: TextbookStudySectionsProps) {
  const [activeCell, setActiveCell] = useState<string | null>(null);
  const [buildInputs, setBuildInputs] = useState<Record<string, string>>({});
  const [checkedBuilds, setCheckedBuilds] = useState<Record<string, boolean>>({});
  const [splitInputs, setSplitInputs] = useState<Record<string, string>>({});
  const [checkedSplits, setCheckedSplits] = useState<Record<string, boolean>>({});
  const [vowelDrillAnswers, setVowelDrillAnswers] = useState<Record<string, string>>({});

  const playSound = (key: string, text: string) => {
    setActiveCell(key);
    void playArabicSpeech({
      text,
      rate: audioRate,
      onEnd: () => {
        setActiveCell((prev) => (prev === key ? null : prev));
      },
    });
    window.setTimeout(() => {
      setActiveCell((prev) => (prev === key ? null : prev));
    }, 900);
  };

  const checkWordBuild = (ex: WordBuildExercise) => {
    const typed = normalizeArabicInput(buildInputs[ex.id] || '');
    const match = ex.acceptedAnswers.some((ans) => normalizeArabicInput(ans) === typed);
    setCheckedBuilds((prev) => ({ ...prev, [ex.id]: match }));
  };

  const checkWordSplit = (ex: WordSplitExercise) => {
    const typedParts = normalizeSplitInput(splitInputs[ex.id] || '');
    const targetParts = ex.letters.map((l) => normalizeArabicInput(l));
    const match =
      typedParts.length === targetParts.length &&
      typedParts.every((part, idx) => part === targetParts[idx]);
    setCheckedSplits((prev) => ({ ...prev, [ex.id]: match }));
  };

  return (
    <div className="space-y-10">
      {/* 1. Listen & Practice Dialogues (PDF p. 6) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
            {lang === 'ar'
              ? data.bannerTitleAr || '١. استمع ومارس التحية'
              : data.bannerTitleEn || '1. Listen & Practice Greetings'}
          </h2>
          <span className="text-xs text-[#5A6B63]">
            {lang === 'ar'
              ? data.bannerMetaAr || 'صفحة ٦ · نشاط ١–٢'
              : data.bannerMetaEn || 'Page 6 · Activities 1–2'}
          </span>
        </div>

        <div className="w-full max-w-3xl mx-auto rounded-[24px] overflow-hidden border border-[#EDE2C8] bg-[#FAF3DF]">
          <img
            src={data.greetingImage}
            alt={lang === 'ar' ? 'مشاهد التحية والتعارف' : 'Arabic greeting scenes'}
            className="w-full h-auto block object-contain"
            loading="lazy"
          />
        </div>

        {data.dialogues.length > 0 && (
          <div className="grid md:grid-cols-3 gap-4">
            {data.dialogues.map((dlg) => (
              <div
                key={dlg.id}
                className="rounded-2xl border border-[#EDE2C8] bg-[#FFFDF6] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-[#2F5D46]">
                    {lang === 'ar' ? dlg.labelAr : dlg.labelEn}
                  </div>
                  <p className="font-arabic-content text-base font-bold text-[#1F2D27] leading-relaxed">
                    {dlg.phraseAr}
                  </p>
                  <p className="font-arabic-content text-sm text-[#5A6B63] leading-relaxed">
                    {dlg.responseAr}
                  </p>
                  <p className="text-[11px] italic text-[#6B7A72] pt-1 border-t border-[#EDE2C8]/70">
                    {lang === 'ar' ? dlg.meaningEn : dlg.transliteration}
                  </p>
                </div>

                <ArabicAudioButton
                  text={`${dlg.phraseAr} ${dlg.responseAr}`}
                  rate={audioRate}
                  size="sm"
                  label={lang === 'ar' ? 'استمع للحوار' : 'Play dialogue'}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Optional Full 28-Letter Overview Grid (PDF p. 2, Activity 3) */}
      {data.alphabetOverview && data.alphabetOverview.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
              {lang === 'ar'
                ? 'استمع ثم انطق: جدول الحروف الكاملة'
                : 'Listen & Pronounce: Complete Arabic Alphabet'}
            </h2>
            <span className="text-xs text-[#5A6B63]">
              {lang === 'ar'
                ? 'انقر على أي حرف لسماع صوته · ص ٢'
                : 'Tap any letter to hear it · p. 2'}
            </span>
          </div>

          <div
            className="grid grid-cols-5 sm:grid-cols-7 lg:grid-cols-8 gap-2 p-3 sm:p-4 rounded-2xl border border-[#EDE2C8] bg-[#FFFDF6]"
            dir="rtl"
          >
            {data.alphabetOverview.map((item, idx) => {
              const key = `ao_${idx}`;
              const isActive = activeCell === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => playSound(key, item.speak)}
                  className={`min-h-[52px] rounded-xl border transition-all cursor-pointer font-arabic-display text-2xl font-bold flex items-center justify-center ${
                    isActive
                      ? 'bg-[#2F5D46] border-[#2F5D46] text-white scale-[0.97]'
                      : idx % 2 === 0
                      ? 'bg-[#FDEAE4]/65 border-[#EDE2C8] text-[#1F2D27] hover:border-[#F27A5E]'
                      : 'bg-[#E3F3F1]/65 border-[#EDE2C8] text-[#1F2D27] hover:border-[#2A9D8F]'
                  }`}
                >
                  {item.glyph}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Optional Short Vowels Guide (Lesson 7, p. 32) */}
      {data.shortVowelsGuide && data.shortVowelsGuide.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
              {lang === 'ar' ? 'تعلّم: الحركات القصيرة والسكون' : 'Learn: Short Vowels & Sukoon'}
            </h2>
            <span className="text-xs text-[#5A6B63]">
              {lang === 'ar' ? 'اضغط على البطاقة لسماع الصوت · ص ٣٢' : 'Tap any card to hear its sound · p. 32'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" dir="rtl">
            {data.shortVowelsGuide.map((item) => {
              const isActive = activeCell === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => playSound(item.id, item.speak)}
                  className={`rounded-2xl border-2 p-4 flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                    isActive
                      ? 'bg-[#2F5D46] border-[#2F5D46] text-white scale-[0.98]'
                      : 'bg-[#FFFDF6] border-[#EDE2C8] text-[#1F2D27] hover:border-[#2A9D8F]'
                  }`}
                >
                  <span
                    className="font-arabic-display text-4xl font-extrabold leading-none"
                    style={{ color: isActive ? '#FCF1CC' : item.accentHex }}
                  >
                    {item.example}
                  </span>
                  <span className="font-arabic-content text-base font-extrabold">{item.nameAr}</span>
                  <span className={`text-[11px] font-bold ${isActive ? 'text-white/85' : 'text-[#5A6B63]'}`}>
                    {item.mark} · {item.soundHint}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Optional Long Vowels Guide (Lesson 8, p. 36) */}
      {data.longVowelsGuide && data.longVowelsGuide.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
              {lang === 'ar' ? 'تعلّم: الحركات الطويلة (ـَا ، ـُو ، ـِي)' : 'Learn: Long Vowels (Madd: ā, ū, ī)'}
            </h2>
            <span className="text-xs text-[#5A6B63]">
              {lang === 'ar' ? 'اضغط للاستماع للمقطع والكلمة · ص 36 نشاط 10' : 'Tap any card to hear the syllable & word · p. 36 Activity 10'}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4" dir="rtl">
            {data.longVowelsGuide.map((item) => {
              const isActive = activeCell === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => playSound(item.id, item.speak)}
                  className={`rounded-2xl border-2 p-4 flex flex-col items-center text-center gap-2.5 cursor-pointer transition-all ${
                    isActive
                      ? 'bg-[#2F5D46] border-[#2F5D46] text-white scale-[0.98]'
                      : 'bg-[#FFFDF6] border-[#EDE2C8] text-[#1F2D27] hover:border-[#2A9D8F]'
                  }`}
                >
                  <ExerciseMedia
                    image={item.image}
                    glyph={item.glyph}
                    alt={lang === 'ar' ? item.meaningAr : item.meaningEn}
                    size="md"
                  />
                  <div className="flex items-center justify-center gap-2.5">
                    <span
                      className="font-arabic-display text-3xl font-extrabold leading-none"
                      style={{ color: isActive ? '#FCF1CC' : item.accentHex }}
                    >
                      {item.syllable}
                    </span>
                    <span className={`text-sm font-bold ${isActive ? 'text-white/75' : 'text-[#5A6B63]'}`}>←</span>
                    <span className="font-arabic-display text-2xl font-extrabold leading-none">
                      {item.word}
                    </span>
                  </div>
                  <span className={`text-[11px] font-bold ${isActive ? 'text-white/90' : 'text-[#5A6B63]'}`}>
                    {lang === 'ar' ? item.meaningAr : item.meaningEn}
                  </span>
                </button>
              );
            })}
          </div>

          {data.longVowelsCorrectionNoteAr && (
            <p className="text-xs text-[#5A6B63] leading-relaxed">
              {lang === 'ar' ? data.longVowelsCorrectionNoteAr : data.longVowelsCorrectionNoteEn}
            </p>
          )}
        </section>
      )}

      {/* 2. Intro Letters Row */}
      {data.introLetters.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
              {lang === 'ar' ? '٢. حروف الدرس الجديدة' : '2. New Letters in This Lesson'}
            </h2>
            <span className="text-xs text-[#5A6B63]">
              {lang === 'ar' ? 'انقر على أي حرف لسماع نطقه · ص ٧' : 'Tap any letter to hear it · p. 7'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            {data.introLetters.map((item, i) => {
              const key = `intro_${i}`;
              const isActive = activeCell === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => playSound(key, item.speak)}
                  className={`min-w-[74px] px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    isActive
                      ? 'bg-[#2A9D8F] border-[#207B70] text-white -translate-y-0.5'
                      : 'bg-[#FFFDF6] border-[#EDE2C8] text-[#1F2D27] hover:border-[#2A9D8F]'
                  }`}
                >
                  <span className="font-arabic-display text-4xl font-extrabold leading-none">
                    {item.glyph}
                  </span>
                  <span className={`text-[11px] font-bold ${isActive ? 'text-white/90' : 'text-[#5A6B63]'}`}>
                    {item.nameAr}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Interactive Letter Forms Table (PDF p. 8, Activity 6) */}
      {data.letterForms.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
              {lang === 'ar' ? '٣. أشكال الحرف حسب موضعه في الكلمة' : '3. Letter Shapes by Position'}
            </h2>
            <span className="text-xs text-[#5A6B63]">
              {lang === 'ar' ? 'صفحة ٨ · نشاط ٦' : 'Page 8 · Activity 6'}
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#EDE2C8] bg-[#FFFDF6]">
            <table className="w-full text-center border-collapse min-w-[520px]" dir="rtl">
              <thead>
                <tr className="bg-[#FAF3DF] text-[#2F5D46] text-xs font-extrabold border-b border-[#EDE2C8]">
                  <th className="py-3 px-3">{lang === 'ar' ? 'منفصل' : 'Alone'}</th>
                  <th className="py-3 px-3">{lang === 'ar' ? 'أول الكلمة' : 'Initial'}</th>
                  <th className="py-3 px-3">{lang === 'ar' ? 'وسط الكلمة' : 'Middle'}</th>
                  <th className="py-3 px-3">{lang === 'ar' ? 'آخر الكلمة' : 'End'}</th>
                  <th className="py-3 px-3">{lang === 'ar' ? 'متكرر' : 'Together'}</th>
                </tr>
              </thead>
              <tbody>
                {data.letterForms.map((row, idx) => (
                  <tr
                    key={row.letter}
                    onClick={() => playSound(`form_${row.letter}`, row.letter)}
                    className={`border-b last:border-b-0 border-[#EDE2C8] cursor-pointer transition-colors hover:bg-[#FAF3DF]/70 ${
                      idx % 2 === 1 ? 'bg-[#FDFBF2]' : 'bg-[#FFFDF6]'
                    }`}
                  >
                    <td className="py-3 px-3 bg-[#FCF1CC]/45">
                      <div className="font-arabic-display text-2xl font-extrabold text-[#C85337]">
                        {row.alone}
                      </div>
                      <div className="text-[10px] font-bold text-[#5A6B63] mt-0.5">{row.nameAr}</div>
                    </td>
                    <td className="py-3 px-3 font-arabic-display text-2xl font-bold text-[#1F2D27]">
                      {row.initial}
                    </td>
                    <td className="py-3 px-3 font-arabic-display text-2xl font-bold text-[#1F2D27]">
                      {row.middle}
                    </td>
                    <td className="py-3 px-3 font-arabic-display text-2xl font-bold text-[#1F2D27]">
                      {row.end}
                    </td>
                    <td className="py-3 px-3 font-arabic-display text-2xl font-bold text-[#2F5D46]">
                      {row.together}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.letterFormsCorrectionNoteAr && (
            <p className="text-xs text-[#5A6B63] leading-relaxed">
              {lang === 'ar' ? data.letterFormsCorrectionNoteAr : data.letterFormsCorrectionNoteEn}
            </p>
          )}
        </section>
      )}

      {/* Optional Illustrated Story Chapters (Lesson 9 — Unit 1 Finale) */}
      {data.storyChapters && data.storyChapters.length > 0 && (
        <section className="space-y-5" dir="rtl">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
              {lang === 'ar' ? 'شخصيات القصة: الإخوة الأربعة' : 'Story Characters: The Four Siblings'}
            </h2>
            <span className="text-xs text-[#5A6B63]">
              {lang === 'ar' ? 'اضغط للاستماع لكل جزء ولكل صوت' : 'Tap to listen to each chapter & sound'}
            </span>
          </div>

          <div className="space-y-5">
            {data.storyChapters.map((ch) => (
              <article
                key={ch.id}
                className="rounded-[24px] border-2 border-[#EDE2C8] bg-[#FFFDF6] p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-5 sm:gap-6"
              >
                <div className="w-40 sm:w-48 md:w-52 aspect-square rounded-2xl overflow-hidden bg-[#FAF3DF] border border-[#EDE2C8] shrink-0">
                  <img
                    src={ch.image}
                    alt={lang === 'ar' ? ch.nameAr : ch.nameEn}
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-3 text-center sm:text-start">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    <span
                      className="inline-flex items-center justify-center min-w-[46px] h-11 px-3 rounded-xl font-arabic-display text-3xl font-extrabold"
                      style={{ backgroundColor: ch.softBgHex, color: ch.accentHex }}
                    >
                      {ch.mark}
                    </span>
                    <div>
                      <div className="text-[11px] font-bold" style={{ color: ch.accentHex }}>
                        {lang === 'ar' ? ch.orderLabelAr : ch.orderLabelEn}
                      </div>
                      <h3 className="font-arabic-display text-2xl font-extrabold text-[#1F2D27] leading-tight">
                        {lang === 'ar' ? ch.nameAr : `${ch.nameAr} · ${ch.nameEn}`}
                      </h3>
                    </div>
                  </div>

                  <p className="font-arabic-content text-base sm:text-lg text-[#1F2D27] leading-relaxed font-medium">
                    {lang === 'ar' ? ch.storyAr : ch.storyEn}
                  </p>

                  {ch.extraNoteAr && (
                    <p className="text-[11px] text-[#5A6B63]">
                      {lang === 'ar' ? ch.extraNoteAr : ch.extraNoteEn}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
                    <ArabicAudioButton
                      text={ch.speakAr}
                      rate={audioRate}
                      size="sm"
                      label={lang === 'ar' ? 'استمع للقصة' : 'Read aloud'}
                    />

                    <div className="flex items-center gap-2">
                      {ch.examples.map((ex, idx) => {
                        const key = `${ch.id}_ex_${idx}`;
                        const isActive = activeCell === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => playSound(key, ex.speak)}
                            className={`min-w-[52px] h-11 px-3 rounded-xl border-2 font-arabic-display text-2xl font-extrabold cursor-pointer transition-all ${
                              isActive
                                ? 'bg-[#2F5D46] border-[#2F5D46] text-white scale-[0.97]'
                                : 'bg-[#FAF3DF] border-[#EDE2C8] text-[#1F2D27] hover:border-[#2A9D8F]'
                            }`}
                          >
                            {ex.text}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Optional Sukoon Golden Rule Spotlight (Lesson 9 — Story Part 2) */}
      {data.sukoonStoryBox && (
        <section
          className="rounded-[26px] border-2 border-[#2F5D46]/25 bg-[#F4F8F5] p-5 sm:p-7 space-y-6"
          dir="rtl"
        >
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-44 sm:w-52 md:w-56 aspect-square rounded-2xl overflow-hidden bg-[#FAF3DF] border border-[#EDE2C8] shrink-0">
              <img
                src={data.sukoonStoryBox.image}
                alt={data.sukoonStoryBox.titleAr}
                className="w-full h-full object-contain"
                loading="lazy"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-3 text-center md:text-start">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2F5D46] text-white text-[11px] font-bold">
                {lang === 'ar' ? 'القاعدة الذهبية' : 'Golden Rule'}
              </div>
              <h2 className="font-display-editorial text-xl sm:text-2xl font-extrabold text-[#1F2D27]">
                {lang === 'ar' ? data.sukoonStoryBox.titleAr : data.sukoonStoryBox.titleEn}
              </h2>
              <p className="font-arabic-content text-base sm:text-lg text-[#2D3C35] leading-relaxed">
                {lang === 'ar' ? data.sukoonStoryBox.narrationAr : data.sukoonStoryBox.narrationEn}
              </p>
              <div className="pt-1 flex justify-center md:justify-start">
                <ArabicAudioButton
                  text={data.sukoonStoryBox.speakAr}
                  rate={audioRate}
                  size="sm"
                  label={lang === 'ar' ? 'استمع لقاعدة السكون' : 'Listen to the rule'}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-[#2F5D46]">
              {lang === 'ar'
                ? 'جرّب نطق الحرف المتحرك مع الساكن نُطقًا واحدًا:'
                : 'Tap to hear each vowel + Sukoon pronounced as ONE beat:'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {data.sukoonStoryBox.pairs.map((pair) => {
                const isActive = activeCell === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => playSound(pair.id, pair.speak)}
                    className={`rounded-2xl border-2 p-4 flex flex-col items-center text-center gap-2 cursor-pointer transition-all ${
                      isActive
                        ? 'bg-[#2F5D46] border-[#2F5D46] text-white scale-[0.98]'
                        : 'bg-[#FFFDF6] border-[#EDE2C8] text-[#1F2D27] hover:border-[#2A9D8F]'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5 font-arabic-display text-lg font-bold">
                      <span
                        className="px-2 py-0.5 rounded-lg"
                        style={{
                          backgroundColor: isActive ? 'rgba(255,255,255,0.18)' : '#FAF3DF',
                          color: isActive ? '#FCF1CC' : pair.accentHex,
                        }}
                      >
                        {pair.moving}
                      </span>
                      <span className={isActive ? 'text-white/75' : 'text-[#5A6B63]'}>+</span>
                      <span className={isActive ? 'text-white' : 'text-[#1F2D27]'}>{pair.sukoon}</span>
                      <ArrowLeft className="w-3.5 h-3.5 opacity-60" />
                    </div>
                    <div
                      className="font-arabic-display text-3xl font-extrabold leading-none"
                      style={{ color: isActive ? '#FCF1CC' : pair.accentHex }}
                    >
                      {pair.combined}
                    </div>
                    <span className={`text-[11px] font-bold ${isActive ? 'text-white/90' : 'text-[#5A6B63]'}`}>
                      {lang === 'ar' ? pair.wordHintAr : pair.wordHintEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. Interactive Vowel & Sukoon Sound Matrix (PDF p. 8 / p. 33 / p. 36) */}
      {data.vowelMatrix.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
              {lang === 'ar'
                ? data.vowelMatrixTitleAr || '٤. شبكة الحركات والسكون الصوتية'
                : data.vowelMatrixTitleEn || '4. Short Vowels & Sukoon Sound Grid'}
            </h2>
            <span className="text-xs text-[#5A6B63]">
              {lang === 'ar'
                ? data.vowelMatrixMetaAr || 'اضغط للاستماع · ص ٨ نشاط ٧'
                : data.vowelMatrixMetaEn || 'Tap to listen · p. 8 Activity 7'}
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#EDE2C8] bg-[#FFFDF6] p-3 sm:p-4">
            {data.vowelMatrixMode === 'long' ? (
              <div className="grid grid-cols-3 gap-2 min-w-[280px] mb-2 text-center text-[11px] font-extrabold text-[#2F5D46]" dir="rtl">
                <div>{lang === 'ar' ? 'مد بالألف (ــَا)' : 'Alif Madd (ā)'}</div>
                <div>{lang === 'ar' ? 'مد بالواو (ــُو)' : 'Waw Madd (ū)'}</div>
                <div>{lang === 'ar' ? 'مد بالياء (ــِي)' : 'Ya Madd (ī)'}</div>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 min-w-[320px] mb-2 text-center text-[11px] font-extrabold text-[#2F5D46]">
                <div>{lang === 'ar' ? 'فتحة (ــَ)' : 'Fatha (a)'}</div>
                <div>{lang === 'ar' ? 'كسرة (ــِ)' : 'Kasra (i)'}</div>
                <div>{lang === 'ar' ? 'ضمة (ــُ)' : 'Damma (u)'}</div>
                <div>{lang === 'ar' ? 'سكون (ــْ)' : 'Sukoon (ْ)'}</div>
              </div>
            )}

            <div className={`space-y-2 ${data.vowelMatrixMode === 'long' ? 'min-w-[280px]' : 'min-w-[320px]'}`} dir="rtl">
              {data.vowelMatrix.map((row) => (
                <div
                  key={row.letter}
                  className={`grid gap-2 ${data.vowelMatrixMode === 'long' ? 'grid-cols-3' : 'grid-cols-4'}`}
                >
                  {row.cells.map((cell, ci) => {
                    const key = `vm_${row.letter}_${ci}`;
                    const isActive = activeCell === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => playSound(key, cell.speak)}
                        className={`py-2.5 px-2 min-h-[54px] rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          isActive
                            ? 'bg-[#2F5D46] border-[#2F5D46] text-white scale-[0.98]'
                            : 'bg-[#FAF3DF] border-[#EDE2C8] text-[#1F2D27] hover:bg-[#FCF1CC] hover:border-[#D9A81F]'
                        }`}
                      >
                        <span className="font-arabic-display text-2xl font-extrabold leading-none">
                          {cell.text}
                        </span>
                        <Volume2
                          className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#FCF1CC]' : 'text-[#5A6B63]/50'}`}
                        />
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Optional Interactive Vowel Placement & Correction Drills (Lessons 7–8, pp. 33–37) */}
      {data.vowelDrills && data.vowelDrills.length > 0 && (
        <div className="space-y-8">
          {(['damma', 'kasra', 'fatha', 'long_fix', 'long_pick'] as const).map((grp) => {
            const items = data.vowelDrills!.filter((d) => d.group === grp);
            if (!items.length) return null;
            return (
              <section key={grp} className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
                    {lang === 'ar' ? items[0].groupTitleAr : items[0].groupTitleEn}
                  </h2>
                  <span className="text-xs text-[#5A6B63]">
                    {lang === 'ar' ? 'استمع ثم اختر الضبط الصحيح' : 'Listen and pick the right vowelization'}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" dir="rtl">
                  {items.map((drill) => {
                    const chosen = vowelDrillAnswers[drill.id];
                    const isCorrect = chosen === drill.correct;
                    return (
                      <div
                        key={drill.id}
                        className="rounded-2xl border border-[#EDE2C8] bg-[#FFFDF6] p-4 flex flex-col items-center text-center gap-3"
                      >
                        <ExerciseMedia
                          image={drill.image}
                          glyph={drill.glyph}
                          alt={lang === 'ar' ? drill.meaningAr : drill.meaningEn}
                          size="lg"
                        />

                        <div className="space-y-0.5">
                          <div className="font-arabic-display text-2xl font-extrabold text-[#1F2D27]">
                            {drill.prompt}
                          </div>
                          <div className="text-[11px] font-bold text-[#5A6B63]">
                            {lang === 'ar' ? drill.promptLabelAr : drill.meaningEn}
                          </div>
                        </div>

                        <ArabicAudioButton
                          text={drill.correct}
                          rate={audioRate}
                          size="sm"
                          label={lang === 'ar' ? 'استمع للكلمة' : 'Listen'}
                        />

                        <div className="grid grid-cols-3 gap-1.5 w-full">
                          {drill.options.map((opt) => {
                            const selected = chosen === opt;
                            const rightOpt = opt === drill.correct;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setVowelDrillAnswers((prev) => ({ ...prev, [drill.id]: opt }));
                                  void playArabicSpeech({ text: opt, rate: audioRate });
                                }}
                                className={`py-2 px-1.5 rounded-xl border-2 font-arabic-display text-lg font-extrabold cursor-pointer transition-all ${
                                  selected
                                    ? rightOpt
                                      ? 'bg-[#2F5D46] border-[#2F5D46] text-white'
                                      : 'bg-[#FDEAE4] border-[#C85337] text-[#C85337]'
                                    : chosen && rightOpt
                                    ? 'bg-[#E6EFE9] border-[#2F5D46] text-[#2F5D46]'
                                    : 'bg-[#FAF3DF] border-[#EDE2C8] text-[#1F2D27] hover:border-[#2A9D8F]'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {chosen && (
                          <div
                            className={`text-xs font-bold flex items-center gap-1 ${
                              isCorrect ? 'text-[#2F5D46]' : 'text-[#C85337]'
                            }`}
                          >
                            {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
                            <span>
                              {isCorrect
                                ? lang === 'ar'
                                  ? `أحسنت! (${drill.meaningAr})`
                                  : `Correct! (${drill.meaningEn})`
                                : lang === 'ar'
                                ? `الصواب: ${drill.correct}`
                                : `Correct: ${drill.correct}`}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* 5. Word Blending Cards: Read (PDF p. 9, Activity 8) */}
      {data.blendingWords.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
              {lang === 'ar' ? '٥. اقرأ: تحليل وتركيب الكلمات' : '5. Read: Blend Letters into Words'}
            </h2>
            <span className="text-xs text-[#5A6B63]">
              {lang === 'ar' ? 'صفحة ٩ · نشاط ٨' : 'Page 9 · Activity 8'}
            </span>
          </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.blendingWords.map((card) => (
            <div
              key={card.id}
              className="rounded-2xl border border-[#EDE2C8] bg-[#FFFDF6] p-4 flex flex-col items-center text-center gap-3"
            >
              <ExerciseMedia
                image={card.image}
                imageZoom={card.imageZoom}
                glyph={card.glyph}
                alt={lang === 'ar' ? card.meaningAr : card.meaningEn}
                size="lg"
              />

              <div className="flex flex-wrap items-center justify-center gap-1.5 font-arabic-display text-lg text-[#5A6B63]" dir="rtl">
                {card.parts.map((part, i) => (
                  <span key={`${card.id}_p${i}`} className="inline-flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-lg bg-[#FAF3DF] text-[#1F2D27] font-bold">
                      {part}
                    </span>
                    {i < card.parts.length - 1 && <span aria-hidden="true">+</span>}
                  </span>
                ))}
                <span aria-hidden="true">=</span>
              </div>

              <div className="space-y-0.5">
                <div
                  className="font-arabic-display text-3xl font-extrabold leading-tight"
                  style={{ color: card.accentHex }}
                >
                  {card.result}
                </div>
                <div className="text-xs font-bold text-[#1F2D27]">
                  {lang === 'ar' ? card.meaningAr : `${card.meaningEn} · ${card.transliteration}`}
                </div>
              </div>

              <ArabicAudioButton
                text={card.result}
                rate={audioRate}
                size="sm"
                label={lang === 'ar' ? 'استمع' : 'Listen'}
              />
            </div>
          ))}
        </div>
        </section>
      )}

      {/* 6. Complete / Build the Word Interactive Drills (PDF pp. 9–10, Activity 9) */}
      {data.wordBuildExercises.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
              {lang === 'ar' ? '٦. أكمل: اركّب الكلمة من حروفها' : '6. Complete: Connect the Letters'}
            </h2>
            <span className="text-xs text-[#5A6B63]">
              {lang === 'ar' ? 'صفحة ٩–١٠ · نشاط ٩' : 'Pages 9–10 · Activity 9'}
            </span>
          </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {data.wordBuildExercises.map((ex) => {
            const status = checkedBuilds[ex.id];
            return (
              <div
                key={ex.id}
                className="rounded-2xl border border-[#EDE2C8] bg-[#FFFDF6] p-5 space-y-4"
              >
                <div className="flex items-center gap-4">
                  <ExerciseMedia
                    image={ex.image}
                    imageZoom={ex.imageZoom}
                    glyph={ex.glyph}
                    alt={lang === 'ar' ? ex.meaningAr : ex.meaningEn}
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div
                      className="flex flex-wrap items-center gap-1.5 font-arabic-display text-xl font-bold text-[#1F2D27]"
                      dir="rtl"
                    >
                      {ex.parts.map((part, i) => (
                        <span key={`${ex.id}_p${i}`} className="inline-flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-lg bg-[#FAF3DF]">{part}</span>
                          {i < ex.parts.length - 1 && <span aria-hidden="true">+</span>}
                        </span>
                      ))}
                      <span>=</span>
                    </div>
                    <p className="text-[11px] text-[#5A6B63]">
                      {lang === 'ar' ? ex.hintAr : ex.hintEn}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    dir="rtl"
                    value={buildInputs[ex.id] || ''}
                    onChange={(e) => {
                      setBuildInputs((prev) => ({ ...prev, [ex.id]: e.target.value }));
                      if (ex.id in checkedBuilds) {
                        setCheckedBuilds((prev) => {
                          const next = { ...prev };
                          delete next[ex.id];
                          return next;
                        });
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') checkWordBuild(ex);
                    }}
                    placeholder={lang === 'ar' ? 'اكتب الكلمة كاملة...' : 'Type the connected word…'}
                    className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl border border-[#EDE2C8] bg-white font-arabic-content text-lg text-[#1F2D27] focus:border-[#2A9D8F] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => checkWordBuild(ex)}
                    className="px-4 py-2 min-h-[42px] rounded-xl bg-[#2A9D8F] hover:bg-[#228579] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {lang === 'ar' ? 'تحقق' : 'Check'}
                  </button>
                </div>

                {status !== undefined && (
                  <div
                    className={`flex items-center justify-between gap-2 text-xs font-bold pt-2 border-t border-[#EDE2C8] ${
                      status ? 'text-[#2F5D46]' : 'text-[#C85337]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {status ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <RotateCcw className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {status
                          ? lang === 'ar'
                            ? `أحسنت! الإجابة الصحيحة: ${ex.answer}`
                            : `Correct! ${ex.answer} (${ex.meaningEn})`
                          : lang === 'ar'
                          ? `حاول مرة أخرى — الإجابة الصحيحة: ${ex.answer}`
                          : `Try again — Target word: ${ex.answer}`}
                      </span>
                    </div>
                    <ArabicAudioButton text={ex.answer} rate={audioRate} size="sm" label="" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        </section>
      )}

      {/* Optional Activity 11: Word Decomposition (حلّل الكلمة إلى حروفها) */}
      {data.wordSplitExercises && data.wordSplitExercises.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
              {lang === 'ar'
                ? '٧. حلّل: فكّك الكلمة إلى حروفها'
                : '7. Split: Break Each Word into Letters'}
            </h2>
            <span className="text-xs text-[#5A6B63]">
              {lang === 'ar'
                ? 'اكتب الحروف مفصولة بمسافة أو + · ص ٥ نشاط ١١'
                : 'Separate letters with space or + · p. 5 Activity 11'}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5" dir="rtl">
            {data.wordSplitExercises.map((ex) => {
              const status = checkedSplits[ex.id];
              return (
                <div
                  key={ex.id}
                  className="rounded-2xl border border-[#EDE2C8] bg-[#FFFDF6] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-arabic-display text-2xl font-extrabold text-[#2F5D46]">
                        {ex.word}
                      </span>
                      <span className="text-xs text-[#5A6B63]">=</span>
                    </div>
                    <ArabicAudioButton text={ex.word} rate={audioRate} size="sm" label="" />
                  </div>

                  {ex.example ? (
                    <div className="flex flex-wrap items-center gap-1.5 font-arabic-display text-xl font-bold text-[#2A9D8F]">
                      {ex.letters.map((ltr, i) => (
                        <span key={`${ex.id}_ex${i}`} className="inline-flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-lg bg-[#E3F3F1]">{ltr}</span>
                          {i < ex.letters.length - 1 && <span aria-hidden="true">+</span>}
                        </span>
                      ))}
                      <span className="text-[11px] font-sans font-bold text-[#5A6B63] ms-2">
                        {lang === 'ar' ? '(مثال محلول)' : '(Example)'}
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          dir="rtl"
                          value={splitInputs[ex.id] || ''}
                          onChange={(e) => {
                            setSplitInputs((prev) => ({ ...prev, [ex.id]: e.target.value }));
                            if (ex.id in checkedSplits) {
                              setCheckedSplits((prev) => {
                                const next = { ...prev };
                                delete next[ex.id];
                                return next;
                              });
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') checkWordSplit(ex);
                          }}
                          placeholder={lang === 'ar' ? 'مثال: ب + ي + ت' : 'e.g. ب + ي + ت'}
                          className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-[#EDE2C8] bg-white font-arabic-content text-base text-[#1F2D27] focus:border-[#2A9D8F] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => checkWordSplit(ex)}
                          className="px-3.5 py-1.5 min-h-[40px] rounded-xl bg-[#2F5D46] hover:bg-[#244A37] text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                        >
                          {lang === 'ar' ? 'تحقق' : 'Check'}
                        </button>
                      </div>

                      {status !== undefined && (
                        <div
                          className={`flex items-center gap-1.5 text-xs font-bold ${
                            status ? 'text-[#2F5D46]' : 'text-[#C85337]'
                          }`}
                        >
                          {status ? (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span>
                            {status
                              ? lang === 'ar'
                                ? `ممتاز! ${ex.letters.join(' + ')}`
                                : `Great! ${ex.letters.join(' + ')}`
                              : lang === 'ar'
                              ? `الحل الصحيح: ${ex.letters.join(' + ')}`
                              : `Answer: ${ex.letters.join(' + ')}`}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Optional Taa Marbuta (ة / ـة) Grammar Spotlight (Lesson 3, p. 16) */}
      {data.taaMarbutaExamples && data.taaMarbutaExamples.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-[#1F2D27] flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#2A9D8F] text-white text-xs font-extrabold">
                ة
              </span>
              <span>
                {lang === 'ar'
                  ? 'تعلّم: التاء المربوطة (ة / ـة)'
                  : 'Grammar: Taa Marbuta (ة / ـة)'}
              </span>
            </h2>
            <span className="text-xs text-[#5A6B63]">
              {lang === 'ar'
                ? 'تُضاف في آخر الاسم لتدل على المؤنث أو المفرد'
                : 'Added at the end of nouns for feminine or single items'}
            </span>
          </div>

          <div className="grid sm:grid-cols-3 gap-4" dir="rtl">
            {data.taaMarbutaExamples.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#EDE2C8] bg-[#FFFDF6] p-4 flex flex-col items-center text-center gap-3"
              >
                {item.image && (
                  <div className="w-24 sm:w-28 aspect-square rounded-2xl overflow-hidden bg-[#FAF3DF] border border-[#EDE2C8] shrink-0">
                    <img
                      src={item.image}
                      alt={item.feminineMeaningAr}
                      className="w-full h-full object-contain"
                      loading="lazy"
                    />
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 font-arabic-display text-xl font-extrabold">
                  <button
                    type="button"
                    onClick={() => void playArabicSpeech({ text: item.baseWord, rate: audioRate })}
                    className="px-2.5 py-1 rounded-xl bg-[#FAF3DF] hover:bg-[#F5EBD0] text-[#5A6B63] cursor-pointer transition-colors"
                  >
                    {item.baseWord}
                  </button>
                  <span className="text-[#2A9D8F] text-sm">+ {item.formGlyph} =</span>
                  <button
                    type="button"
                    onClick={() => void playArabicSpeech({ text: item.feminineWord, rate: audioRate })}
                    className="px-3 py-1 rounded-xl bg-[#2F5D46] hover:bg-[#244A37] text-white cursor-pointer transition-colors"
                  >
                    {item.feminineWord}
                  </button>
                </div>

                <div className="text-xs text-[#5A6B63] leading-relaxed">
                  {lang === 'ar'
                    ? `${item.baseMeaningAr} ← ${item.feminineMeaningAr}`
                    : `${item.baseMeaningEn} → ${item.feminineMeaningEn}`}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
