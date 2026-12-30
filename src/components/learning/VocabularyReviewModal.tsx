import { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, RotateCcw } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import type { VocabularyCard } from '@/src/types/academy';
import { ArabicAudioButton, Button, Modal, ProgressBar } from '@/src/components/ui/AcademyUI';
import { AlmLetterFace } from '@/src/components/ui/AlmMascots';

const FLASHCARD_TONES = [
  { key: 'sage' as const, bg: 'bg-[#2F5D46]', text: 'text-white', sub: 'text-white/80', divider: 'border-white/25' },
  { key: 'gold' as const, bg: 'bg-[#D9A81F]', text: 'text-[#1F2D27]', sub: 'text-[#1F2D27]/75', divider: 'border-[#1F2D27]/20' },
  { key: 'coral' as const, bg: 'bg-[#F27A5E]', text: 'text-white', sub: 'text-white/85', divider: 'border-white/25' },
  { key: 'teal' as const, bg: 'bg-[#2A9D8F]', text: 'text-white', sub: 'text-white/85', divider: 'border-white/25' },
];

interface VocabularyReviewModalProps {
  open: boolean;
  onClose: () => void;
  cards: VocabularyCard[];
}

export function VocabularyReviewModal({ open, onClose, cards }: VocabularyReviewModalProps) {
  const { lang } = useI18n();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const safeCards = cards.length > 0 ? cards : [];
  const current = safeCards[index] || safeCards[0];
  const tone = FLASHCARD_TONES[index % FLASHCARD_TONES.length];
  const leadLetter = (current?.arabic || '').replace(/[^\u0621-\u064A]/g, '')[0] || 'ا';

  const handleStep = (delta: number) => {
    setRevealed(false);
    setIndex((prev) => {
      const next = prev + delta;
      if (next < 0) return safeCards.length - 1;
      if (next >= safeCards.length) return 0;
      return next;
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={lang === 'ar' ? 'مراجعة سريعة للمفردات' : 'Vocabulary Quick Review'}
      subtitle={
        safeCards.length > 0
          ? lang === 'ar'
            ? `بطاقة ${index + 1} من ${safeCards.length} · من دروس المنهج`
            : `Card ${index + 1} of ${safeCards.length} · From active MSA lessons`
          : undefined
      }
      maxWidth="max-w-lg"
    >
      {!current ? (
        <p className="text-sm text-academy-muted py-4">
          {lang === 'ar'
            ? 'لا توجد مفردات متاحة للمراجعة حالياً.'
            : 'No vocabulary cards are available right now.'}
        </p>
      ) : (
        <div className="space-y-5">
          <ProgressBar
            value={Math.round(((index + 1) / safeCards.length) * 100)}
            tone="gold"
            height="md"
          />

          {/* Section 06: Playful dashed colored flashcard */}
          <div className={`play-flashcard ${tone.bg} ${tone.text} p-7 sm:p-9 text-center space-y-4 transition-colors duration-200`}>
            <div className="relative z-10 flex justify-center">
              <AlmLetterFace letter={leadLetter} tone={tone.key} size="md" />
            </div>
            <div className={`relative z-10 text-xs font-mono font-bold uppercase tracking-wide ${tone.sub}`}>
              {current.skill}
            </div>
            <div className="relative z-10 font-arabic-display text-4xl sm:text-5xl font-extrabold leading-relaxed">
              {current.arabic}
            </div>
            <div className={`relative z-10 text-xs sm:text-sm font-semibold italic ${tone.sub}`}>
              {current.transliteration}
            </div>
            <div className="relative z-10 flex justify-center pt-1">
              <ArabicAudioButton
                text={current.arabic}
                label={lang === 'ar' ? 'استماع للنطق' : 'Listen'}
              />
            </div>

            {revealed ? (
              <div className={`relative z-10 pt-4 border-t ${tone.divider} space-y-2 animate-gaa-in`}>
                <div className="text-lg font-extrabold">
                  {lang === 'ar' ? current.meaningAr || current.meaningEn : current.meaningEn}
                </div>
                <div className="font-arabic-content text-base pt-1 opacity-95">
                  {current.exampleAr}
                </div>
                <div className={`text-xs font-semibold ${tone.sub}`}>{current.exampleEn}</div>
              </div>
            ) : (
              <div className="relative z-10 pt-3">
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="inline-flex items-center gap-2 bg-white text-[#1F2D27] hover:bg-[#FCF1CC] font-extrabold text-xs px-5 py-2.5 rounded-full shadow-[0_3px_0_rgba(31,45,39,0.16)] transition-all cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'إظهار المعنى والمثال' : 'Reveal Meaning & Example'}</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <Button variant="outline" size="sm" onClick={() => handleStep(-1)}>
              <ChevronLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              <span>{lang === 'ar' ? 'السابقة' : 'Previous'}</span>
            </Button>
            <button
              type="button"
              onClick={() => {
                setIndex(0);
                setRevealed(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5A6B63] hover:text-[#2F5D46] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إعادة' : 'Restart'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              className="inline-flex items-center gap-1.5 bg-[#F27A5E] hover:bg-[#E5694B] text-white font-extrabold text-xs px-5 py-2.5 min-h-[40px] rounded-full shadow-[0_3px_0_rgba(165,64,42,0.45)] transition-all cursor-pointer"
            >
              <span>{lang === 'ar' ? 'التالية' : 'Next'}</span>
              <ChevronRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
