import { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, RotateCcw } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import type { VocabularyCard } from '@/src/types/academy';
import { ArabicAudioButton, Button, Modal, ProgressBar } from '@/src/components/ui/AcademyUI';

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
            height="sm"
          />

          <div className="bg-academy-canvas border border-academy-border rounded-[16px] p-6 sm:p-8 text-center space-y-4">
            <div className="text-xs font-mono text-academy-emerald uppercase tracking-wide">
              {current.skill}
            </div>
            <div className="font-arabic-content text-3xl sm:text-4xl font-semibold text-academy-navy leading-relaxed">
              {current.arabic}
            </div>
            <div className="text-xs sm:text-sm text-academy-subtle italic">
              {current.transliteration}
            </div>
            <div className="flex justify-center pt-1">
              <ArabicAudioButton
                text={current.arabic}
                label={lang === 'ar' ? 'استماع للنطق' : 'Listen'}
              />
            </div>

            {revealed ? (
              <div className="pt-4 border-t border-academy-border space-y-2 animate-gaa-in">
                <div className="text-base font-semibold text-academy-navy">
                  {lang === 'ar' ? current.meaningAr || current.meaningEn : current.meaningEn}
                </div>
                <div className="font-arabic-content text-base text-academy-ink pt-1">
                  {current.exampleAr}
                </div>
                <div className="text-xs text-academy-subtle">{current.exampleEn}</div>
              </div>
            ) : (
              <div className="pt-3">
                <Button variant="outline" size="sm" onClick={() => setRevealed(true)}>
                  <Eye className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'إظهار المعنى والمثال' : 'Reveal Meaning & Example'}</span>
                </Button>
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
              className="inline-flex items-center gap-1.5 text-xs font-medium text-academy-subtle hover:text-academy-navy cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إعادة' : 'Restart'}</span>
            </button>
            <Button variant="secondary" size="sm" onClick={() => handleStep(1)}>
              <span>{lang === 'ar' ? 'التالية' : 'Next'}</span>
              <ChevronRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
