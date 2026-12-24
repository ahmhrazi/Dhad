import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { PLACEMENT_QUESTIONS } from '@/src/data/seedCatalog';
import { savePlacementAttempt } from '@/src/services/academyService';
import type { CefrLevel } from '@/src/types/academy';
import {
  AcademyLogoMark,
  ArabicAudioButton,
  Button,
  LanguageToggle,
  useToast,
} from '@/src/components/ui/AcademyUI';
import { DhadMascot, DhadMascotBanner } from '@/src/components/ui/DhadMascot';
import { DHAD_EASE } from '@/src/components/ui/MotionPrimitives';

interface PlacementTestPageProps {
  userUid: string | null;
  onBack: () => void;
  onComplete: (recommendedLevel: CefrLevel) => void;
  onSignInPrompt: () => void;
}

export function PlacementTestPage({
  userUid,
  onBack,
  onComplete,
  onSignInPrompt,
}: PlacementTestPageProps) {
  const { lang } = useI18n();
  const { notify } = useToast();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    correctCount: number;
    totalCount: number;
    scorePercent: number;
    recommendedLevel: CefrLevel;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const current = PLACEMENT_QUESTIONS[step];
  const progressPct = ((step + (result ? 1 : 0)) / PLACEMENT_QUESTIONS.length) * 100;

  const computeLevel = (correct: number, total: number): CefrLevel => {
    const ratio = correct / total;
    if (ratio >= 0.95) return 'B2';
    if (ratio >= 0.78) return 'B1';
    if (ratio >= 0.58) return 'A2';
    if (ratio >= 0.34) return 'A1';
    return 'Pre-A1';
  };

  const handleFinish = async () => {
    const correctCount = PLACEMENT_QUESTIONS.filter(
      (q) => answers[q.id] === q.correctOptionId
    ).length;
    const totalCount = PLACEMENT_QUESTIONS.length;
    const scorePercent = Math.round((correctCount / totalCount) * 100);
    const recommendedLevel = computeLevel(correctCount, totalCount);

    setResult({ correctCount, totalCount, scorePercent, recommendedLevel });

    if (userUid) {
      setSaving(true);
      try {
        await savePlacementAttempt({
          studentUid: userUid,
          scorePercent,
          recommendedLevel,
          correctCount,
          totalCount,
        });
        notify(
          lang === 'ar'
            ? `تم حفظ نتيجة اختبار تحديد المستوى (${recommendedLevel}).`
            : `Placement result saved (${recommendedLevel}).`,
          'success'
        );
      } catch {
        notify('Could not save placement attempt.', 'error');
      } finally {
        setSaving(false);
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-academy-canvas flex flex-col overflow-x-clip">
        {/* Clean Editorial Header with Animated Progress Hairline */}
        <header className="sticky top-0 z-30 bg-academy-canvas/90 backdrop-blur-md border-b border-academy-border/80">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={onBack}
                className="text-academy-muted hover:text-academy-navy hover:bg-academy-surface-muted transition-colors cursor-pointer p-2 rounded-full shrink-0"
                aria-label="Back"
              >
                <ArrowLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </button>
              <AcademyLogoMark size={26} />
              <span className="font-display-editorial font-bold text-base sm:text-lg text-academy-navy truncate">
                {lang === 'ar' ? 'اختبار تحديد المستوى' : 'MSA Placement Diagnostic'}
              </span>
            </div>
            <LanguageToggle />
          </div>
          <div className="h-[2.5px] w-full bg-academy-border/60 overflow-hidden">
            <motion.div
              className="h-full origin-left rtl:origin-right bg-gradient-to-r from-academy-emerald via-academy-gold to-academy-emerald-light"
              initial={false}
              animate={{ scaleX: progressPct / 100 }}
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            />
          </div>
        </header>

        <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
          {/* Calm Step Counter */}
          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-academy-subtle">
            <span>
              {result
                ? lang === 'ar'
                  ? 'اكتمل التقييم بنجاح'
                  : 'Assessment Complete'
                : `${lang === 'ar' ? 'السؤال' : 'Question'} ${String(step + 1).padStart(2, '0')} / ${String(
                    PLACEMENT_QUESTIONS.length
                  ).padStart(2, '0')}`}
            </span>
            <span>{Math.round(progressPct)}%</span>
          </div>

          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: lang === 'ar' ? -18 : 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: lang === 'ar' ? 18 : -18 }}
                transition={{ duration: 0.34, ease: DHAD_EASE }}
                className="space-y-6"
              >
                <DhadMascotBanner
                  size="sm"
                  variant="wave"
                  message={
                    lang === 'ar'
                      ? step === 0
                        ? 'أهلاً بك يا بطل! استمع للكلمة واختر الإجابة الصحيحة بهدوء.'
                        : 'أنت تتقدّم بشكل رائع! واصل بنفس الحماس.'
                      : step === 0
                      ? 'Welcome! Listen to the Arabic cue and choose the closest match.'
                      : 'Great pace so far—keep going comfortably.'
                  }
                />

                <div className="relative bg-academy-surface border border-academy-border rounded-[28px] p-6 sm:p-9 shadow-[0_18px_45px_rgba(20,36,58,0.06)] space-y-7 overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-academy-emerald via-academy-gold to-academy-emerald"
                  />

                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums text-academy-emerald font-semibold">
                      <span className="w-5 h-px bg-academy-gold" aria-hidden="true" />
                      <span>
                        CEFR {current.level} · {current.skill}
                      </span>
                    </div>
                    <h1 className="font-display-editorial text-2xl sm:text-[1.75rem] font-semibold text-academy-navy leading-snug">
                      {lang === 'ar' ? current.promptAr : current.promptEn}
                    </h1>
                  </div>

                  {/* Sculptural Amiri Arabic Stimulus Stage */}
                  <div className="bg-[#F6F1E6] border border-academy-border rounded-[20px] p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
                    <p className="font-arabic-display text-3xl sm:text-4xl text-academy-navy leading-[1.7]">
                      {current.arabicStimulus}
                    </p>
                    <ArabicAudioButton text={current.arabicStimulus} size="md" />
                  </div>

                  <div className="space-y-3" role="radiogroup" aria-label="Answer options">
                    {current.options.map((opt) => {
                      const selected = answers[current.id] === opt.id;
                      return (
                        <motion.button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: opt.id }))}
                          className={`w-full text-start px-5 py-4 min-h-[52px] rounded-[16px] border text-sm transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                            selected
                              ? 'border-academy-emerald bg-academy-emerald/8 text-academy-navy font-semibold shadow-[0_6px_18px_rgba(19,133,114,0.1)]'
                              : 'border-academy-border bg-academy-surface text-academy-ink hover:bg-academy-canvas hover:border-academy-border-strong'
                          }`}
                        >
                          <span className="leading-snug">
                            {lang === 'ar' ? opt.labelAr : opt.labelEn}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`w-4.5 h-4.5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                              selected
                                ? 'border-academy-emerald bg-academy-emerald'
                                : 'border-academy-border-strong'
                            }`}
                          >
                            {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-5 border-t border-academy-border">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={step === 0}
                      onClick={() => setStep((s) => Math.max(0, s - 1))}
                      className="rounded-full px-5"
                    >
                      {lang === 'ar' ? 'السابق' : 'Previous'}
                    </Button>
                    {step < PLACEMENT_QUESTIONS.length - 1 ? (
                      <Button
                        size="sm"
                        disabled={!answers[current.id]}
                        onClick={() => setStep((s) => s + 1)}
                        className="group rounded-full px-6 bg-academy-navy hover:bg-academy-emerald text-white"
                      >
                        <span>{lang === 'ar' ? 'التالي' : 'Next Question'}</span>
                        <ArrowRight
                          className={`w-3.5 h-3.5 ${lang === 'ar' ? 'rotate-180' : ''}`}
                        />
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={!answers[current.id] || saving}
                        onClick={handleFinish}
                        className="rounded-full px-6"
                      >
                        {lang === 'ar' ? 'عرض النتيجة' : 'View Recommended Level'}
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, ease: DHAD_EASE }}
                className="relative bg-academy-surface border border-academy-border rounded-[32px] p-8 sm:p-12 text-center shadow-[0_24px_56px_rgba(20,36,58,0.1)] space-y-7 overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-academy-emerald via-academy-gold to-academy-emerald"
                />

                <div className="flex flex-col items-center gap-4">
                  <div className="dhad-arch-frame bg-[#F6F1E6] border border-academy-border px-7 pt-7 pb-4 inline-flex items-center justify-center">
                    <DhadMascot size="xl" variant="celebrate" floating />
                  </div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-academy-emerald">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'أحسنت يا بطل!' : 'Wonderful effort!'}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-academy-subtle">
                    {lang === 'ar' ? 'المستوى المقترح لك' : 'Recommended Starting Level'}
                  </p>
                  <h1 className="font-display-editorial text-5xl font-bold text-academy-navy tracking-tight">
                    CEFR {result.recommendedLevel}
                  </h1>
                  <p className="text-sm text-academy-muted font-mono tabular-nums pt-1">
                    {result.correctCount} / {result.totalCount} · {result.scorePercent}%
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {userUid ? (
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => onComplete(result.recommendedLevel)}
                      className="rounded-full px-8"
                    >
                      {lang === 'ar' ? 'متابعة إلى خطة التعلم' : 'Continue to Learning Plan'}
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={onSignInPrompt}
                      className="rounded-full px-8"
                    >
                      {lang === 'ar' ? 'سجّل الدخول لحفظ مستواك' : 'Sign In to Save Level'}
                    </Button>
                  )}
                  <Button variant="outline" size="lg" onClick={onBack} className="rounded-full px-7">
                    {lang === 'ar' ? 'العودة للرئيسية' : 'Return Home'}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
