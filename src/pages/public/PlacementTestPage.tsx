import { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { PLACEMENT_QUESTIONS } from '@/src/data/seedCatalog';
import { savePlacementAttempt } from '@/src/services/academyService';
import type { CefrLevel } from '@/src/types/academy';
import {
  AcademyLogoMark,
  ArabicAudioButton,
  Button,
  LanguageToggle,
  ProgressBar,
  useToast,
} from '@/src/components/ui/AcademyUI';
import { Card } from '@/src/components/ui/FormPrimitives';
import { DhadMascot, DhadMascotBanner } from '@/src/components/ui/DhadMascot';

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
    <div className="min-h-screen bg-academy-canvas flex flex-col">
      <header className="sticky top-0 z-30 bg-academy-surface/95 backdrop-blur border-b border-academy-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="text-academy-muted hover:text-academy-navy hover:bg-academy-surface-muted transition-colors cursor-pointer p-2 rounded-[10px] shrink-0"
              aria-label="Back"
            >
              <ArrowLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </button>
            <AcademyLogoMark size={24} />
            <span className="font-semibold text-sm text-academy-navy truncate">
              {lang === 'ar' ? 'اختبار تحديد المستوى — الفصحى الحديثة' : 'MSA Placement Diagnostic'}
            </span>
          </div>
          <LanguageToggle />
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <ProgressBar
          value={progressPct}
          label={
            result
              ? lang === 'ar'
                ? 'اكتمل الاختبار'
                : 'Assessment Complete'
              : `${lang === 'ar' ? 'السؤال' : 'Question'} ${step + 1} / ${PLACEMENT_QUESTIONS.length}`
          }
        />

        {!result ? (
          <>
            <DhadMascotBanner
              size="md"
              variant="wave"
              message={
                lang === 'ar'
                  ? step === 0
                    ? 'أهلاً بك يا بطل! استمع للكلمة واختر الإجابة الصحيحة بهدوء.'
                    : 'أنت تتقدّم بشكل رائع! واصل بنفس الحماس.'
                  : step === 0
                  ? 'Welcome, superstar! Listen to the Arabic word and pick the best match.'
                  : 'Awesome job so far! Keep going at your own pace.'
              }
            />
            <Card padding="lg" className="space-y-6 shadow-[var(--shadow-soft)] animate-gaa-in">
            <div className="text-xs font-mono tabular-nums text-academy-emerald font-medium">
              CEFR {current.level} · {current.skill}
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-academy-navy leading-snug">
              {lang === 'ar' ? current.promptAr : current.promptEn}
            </h1>

            <div className="bg-academy-canvas border border-academy-border rounded-[16px] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
              <p className="font-arabic-content text-2xl sm:text-3xl text-academy-navy leading-[1.9]">
                {current.arabicStimulus}
              </p>
              <ArabicAudioButton text={current.arabicStimulus} size="md" />
            </div>

            <div className="space-y-2.5" role="radiogroup" aria-label="Answer options">
              {current.options.map((opt) => {
                const selected = answers[current.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: opt.id }))}
                    className={`w-full text-start px-4 py-3.5 min-h-[48px] rounded-[12px] border text-sm transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 ${
                      selected
                        ? 'border-academy-emerald bg-academy-emerald/8 text-academy-navy font-medium'
                        : 'border-academy-border bg-academy-surface text-academy-ink hover:bg-academy-canvas hover:border-academy-border-strong'
                    }`}
                  >
                    <span className="leading-snug">{lang === 'ar' ? opt.labelAr : opt.labelEn}</span>
                    <span
                      aria-hidden="true"
                      className={`w-4 h-4 rounded-full border-2 shrink-0 transition-colors ${
                        selected
                          ? 'border-academy-emerald bg-academy-emerald'
                          : 'border-academy-border-strong'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-academy-border">
              <Button
                variant="outline"
                size="sm"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                {lang === 'ar' ? 'السابق' : 'Previous'}
              </Button>
              {step < PLACEMENT_QUESTIONS.length - 1 ? (
                <Button
                  size="sm"
                  disabled={!answers[current.id]}
                  onClick={() => setStep((s) => s + 1)}
                >
                  {lang === 'ar' ? 'التالي' : 'Next Question'}
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!answers[current.id] || saving}
                  onClick={handleFinish}
                >
                  {lang === 'ar' ? 'عرض النتيجة' : 'View Recommended Level'}
                </Button>
              )}
            </div>
          </Card>
          </>
        ) : (
          <Card padding="lg" className="space-y-6 text-center shadow-[var(--shadow-soft)] animate-gaa-in">
            <div className="flex flex-col items-center gap-2">
              <DhadMascot size="xl" variant="celebrate" floating />
              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-academy-success bg-academy-success-soft rounded-full px-4 py-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{lang === 'ar' ? 'أحسنت يا بطل!' : 'Hooray! Well done!'}</span>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-academy-subtle">
                {lang === 'ar' ? 'المستوى المقترح لك' : 'Recommended Starting Level'}
              </p>
              <h1 className="text-4xl font-semibold text-academy-navy font-mono tabular-nums tracking-tight">
                CEFR {result.recommendedLevel}
              </h1>
              <p className="text-sm text-academy-muted font-mono tabular-nums">
                {result.correctCount} / {result.totalCount} · {result.scorePercent}%
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {userUid ? (
                <Button variant="secondary" onClick={() => onComplete(result.recommendedLevel)}>
                  {lang === 'ar' ? 'متابعة إلى خطة التعلم' : 'Continue to Learning Plan'}
                </Button>
              ) : (
                <Button variant="secondary" onClick={onSignInPrompt}>
                  {lang === 'ar' ? 'سجّل الدخول لحفظ مستواك' : 'Sign In to Save Level'}
                </Button>
              )}
              <Button variant="outline" onClick={onBack}>
                {lang === 'ar' ? 'العودة للرئيسية' : 'Return Home'}
              </Button>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
