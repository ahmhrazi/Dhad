import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  NotebookPen,
  RotateCcw,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { getActivitiesForLesson, SEED_VOCABULARY } from '@/src/data/seedCatalog';
import type { Lesson, LessonActivity } from '@/src/types/academy';
import { ArabicAudioButton, Button, ProgressBar } from '@/src/components/ui/AcademyUI';
import { Alert, Card, Tabs, Textarea } from '@/src/components/ui/FormPrimitives';

interface LessonPlayerProps {
  lesson: Lesson;
  isChildMode?: boolean;
  programTitle?: string;
  lessonPosition?: number;
  totalLessons?: number;
  onBack: () => void;
  onComplete: (score: number, passed: boolean) => Promise<void>;
  onPrevLesson?: () => void;
  onNextLesson?: () => void;
}

export function LessonPlayer({
  lesson,
  isChildMode = false,
  programTitle,
  lessonPosition,
  totalLessons,
  onBack,
  onComplete,
  onPrevLesson,
  onNextLesson,
}: LessonPlayerProps) {
  const { lang } = useI18n();
  const activities = useMemo(() => getActivitiesForLesson(lesson), [lesson]);
  const vocab = SEED_VOCABULARY[lesson.id] || [];

  const [tab, setTab] = useState<'study' | 'practice'>('study');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [wordOrders, setWordOrders] = useState<Record<string, string[]>>({});
  const [writingResponses, setWritingResponses] = useState<Record<string, string>>({});
  const [matchSelections, setMatchSelections] = useState<Record<string, Record<string, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const [notesOpen, setNotesOpen] = useState(false);
  const [notesText, setNotesText] = useState('');

  // Reset interactive state & load lesson-scoped local notes when lesson changes
  useEffect(() => {
    setTab('study');
    setSelectedAnswers({});
    setWordOrders({});
    setWritingResponses({});
    setMatchSelections({});
    setSubmitted(false);
    setFinalScore(null);
    try {
      setNotesText(localStorage.getItem(`gaa_note_${lesson.id}`) || '');
    } catch {
      setNotesText('');
    }
  }, [lesson.id]);

  const handleNotesChange = (value: string) => {
    setNotesText(value);
    try {
      localStorage.setItem(`gaa_note_${lesson.id}`, value);
    } catch {
      // ignore storage quota errors
    }
  };

  const stepProgressPct = submitted && finalScore !== null && finalScore >= 60 ? 100 : tab === 'practice' ? 66 : 33;

  const evaluateActivity = (act: LessonActivity): boolean => {
    if (act.type === 'word_order' && act.orderedTokens) {
      const picked = wordOrders[act.id] || [];
      return picked.join(' ') === act.orderedTokens.join(' ');
    }
    if (act.type === 'matching' && act.matchPairs) {
      const picks = matchSelections[act.id] || {};
      return act.matchPairs.every((pair) => picks[pair.leftAr] === pair.rightEn);
    }
    if (act.type === 'writing') {
      return (writingResponses[act.id] || '').trim().length >= 5;
    }
    return selectedAnswers[act.id] === act.correctAnswer;
  };

  const handleGrade = async () => {
    let earned = 0;
    let total = 0;
    for (const act of activities) {
      total += act.points;
      if (evaluateActivity(act)) earned += act.points;
    }
    const score = total > 0 ? Math.round((earned / total) * 100) : 100;
    const passed = score >= 60;
    setFinalScore(score);
    setSubmitted(true);
    setSaving(true);
    try {
      await onComplete(score, passed);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setFinalScore(null);
    setSelectedAnswers({});
    setWordOrders({});
    setMatchSelections({});
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Study Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-academy-muted hover:text-academy-navy transition-colors cursor-pointer"
        >
          <ArrowLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
          <span>{lang === 'ar' ? 'العودة للدروس' : 'Back to Curriculum'}</span>
        </button>
        <div className="text-xs font-mono tabular-nums text-academy-subtle">
          <span className="text-academy-emerald font-medium">CEFR {lesson.levelCode}</span>
          <span className="mx-1.5">·</span>
          <span>v{lesson.curriculumVersion}</span>
          <span className="mx-1.5">·</span>
          <span>{lesson.estimatedMinutes ?? 15} min</span>
        </div>
      </div>

      <Card padding="none" className="overflow-hidden shadow-[var(--shadow-soft)]">
        {/* Lesson Title Header */}
        <div className="px-6 sm:px-8 py-6 border-b border-academy-border space-y-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-academy-subtle">
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-3.5 h-3.5 text-academy-emerald shrink-0" />
                <span className="truncate">
                  {programTitle ? `${programTitle} · ` : ''}
                  {lang === 'ar' ? lesson.moduleTitleAr : lesson.moduleTitleEn}
                </span>
              </div>
              {lessonPosition !== undefined && totalLessons !== undefined && (
                <span className="font-mono tabular-nums shrink-0">
                  {lang === 'ar'
                    ? `درس ${lessonPosition} من ${totalLessons}`
                    : `Lesson ${lessonPosition} of ${totalLessons}`}
                </span>
              )}
            </div>
            <h1
              className={`${
                isChildMode ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
              } font-semibold text-academy-navy tracking-tight`}
            >
              {lang === 'ar' ? lesson.titleAr : lesson.titleEn}
            </h1>
          </div>

          <div className="space-y-1.5">
            <ProgressBar value={stepProgressPct} height="sm" />
            <div className="flex items-center justify-between text-[11px] text-academy-subtle">
              <span className={tab === 'study' && !submitted ? 'text-academy-navy font-medium' : ''}>
                {lang === 'ar' ? '١. الدراسة' : '1. Study'}
              </span>
              <span className={tab === 'practice' && !submitted ? 'text-academy-navy font-medium' : ''}>
                {lang === 'ar' ? '٢. التطبيق' : '2. Practice'}
              </span>
              <span
                className={
                  submitted && finalScore !== null && finalScore >= 60
                    ? 'text-academy-success font-medium'
                    : ''
                }
              >
                {lang === 'ar' ? '٣. الإكمال' : '3. Completed'}
              </span>
            </div>
          </div>

          <Tabs
            value={tab}
            onChange={setTab}
            options={[
              {
                id: 'study',
                label: lang === 'ar' ? '1. الدراسة والمفردات' : '1. Study & Vocabulary',
                count: vocab.length || undefined,
              },
              {
                id: 'practice',
                label: lang === 'ar' ? '2. الأنشطة التفاعلية' : '2. Interactive Practice',
                count: activities.length,
              },
            ]}
          />
        </div>

        {/* Study View */}
        {tab === 'study' ? (
          <div className="p-6 sm:p-8 space-y-8">
            <div className="bg-academy-canvas border border-academy-border rounded-[16px] p-6 sm:p-8 space-y-5">
              <p
                className={`font-arabic-content ${
                  isChildMode ? 'text-3xl sm:text-[34px]' : 'text-2xl sm:text-[28px]'
                } leading-[2.2] text-academy-navy`}
              >
                {lesson.arabicPassage}
              </p>
              {lesson.transliteration && (
                <p className="text-sm text-academy-subtle italic leading-relaxed border-t border-academy-border pt-4">
                  {lesson.transliteration}
                </p>
              )}
              {lesson.arabicPassage && (
                <div>
                  <ArabicAudioButton
                    text={lesson.arabicPassage}
                    size="md"
                    label={lang === 'ar' ? 'استمع إلى النص العربي' : 'Listen to Arabic Passage'}
                  />
                </div>
              )}
            </div>

            <div className="space-y-2 max-w-2xl">
              <h2 className="text-sm font-semibold text-academy-navy">
                {lang === 'ar' ? 'الشرح والتوجيه' : 'Guided Explanation'}
              </h2>
              <p className="text-sm sm:text-[15px] text-academy-muted leading-relaxed">
                {lesson.englishExplanation}
              </p>
            </div>

            {vocab.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-sm font-semibold text-academy-navy">
                  {lang === 'ar' ? 'المفردات الأساسية' : 'Key Vocabulary'}
                </h2>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {vocab.map((card) => (
                    <div
                      key={card.id}
                      className="p-5 rounded-[14px] border border-academy-border bg-academy-canvas space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-arabic-content text-2xl font-semibold text-academy-navy">
                          {card.arabic}
                        </span>
                        <ArabicAudioButton text={card.arabic} label="" />
                      </div>
                      <div className="text-xs text-academy-subtle italic">
                        {card.transliteration}
                      </div>
                      <div className="text-sm font-semibold text-academy-ink">
                        {card.meaningEn}
                      </div>
                      <div className="font-arabic-content text-sm text-academy-muted pt-2 border-t border-academy-border">
                        {card.exampleAr}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-5 border-t border-academy-border flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-academy-subtle max-w-md leading-relaxed">
                {lang === 'ar'
                  ? 'لا يُعدّ الدرس مكتملاً إلا بعد إتمام التمارين التفاعلية بنجاح (60% فأعلى).'
                  : 'Complete the interactive practice activities (60%+) to record this lesson complete.'}
              </p>
              <Button variant="secondary" size="md" onClick={() => setTab('practice')}>
                {lang === 'ar' ? 'ابدأ الأنشطة التفاعلية' : 'Start Interactive Practice'}
              </Button>
            </div>
          </div>
        ) : (
          /* Practice View */
          <div className="p-6 sm:p-8 space-y-6">
            {submitted && finalScore !== null && (
              <Alert
                tone={finalScore >= 60 ? 'success' : 'warning'}
                title={
                  finalScore >= 60
                    ? lang === 'ar'
                      ? 'ممتاز! تم إكمال الدرس وحفظ تقدمك.'
                      : 'Lesson completed and progress saved.'
                    : lang === 'ar'
                    ? 'حاول مرة أخرى لتحقيق 60% فأعلى.'
                    : 'Review your answers and retry to reach 60% or higher.'
                }
              >
                <div className="pt-2 space-y-3">
                  <ProgressBar
                    value={finalScore}
                    label={lang === 'ar' ? 'النتيجة' : 'Score'}
                    tone={finalScore >= 60 ? 'emerald' : 'gold'}
                  />
                  <Button variant="outline" size="sm" onClick={handleReset}>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'إعادة المحاولة' : 'Retry Practice'}</span>
                  </Button>
                </div>
              </Alert>
            )}

            <div className="space-y-4">
              {activities.map((act, idx) => {
                const isCorrect = submitted ? evaluateActivity(act) : null;
                return (
                  <div
                    key={act.id}
                    className={`p-5 sm:p-6 rounded-[14px] border bg-academy-canvas space-y-4 transition-colors ${
                      submitted
                        ? isCorrect
                          ? 'border-academy-success/40'
                          : 'border-academy-error/40'
                        : 'border-academy-border'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                      <span className="text-academy-subtle">
                        Activity {idx + 1} · {act.type.replace('_', ' ')}
                      </span>
                      <span className="text-academy-emerald font-medium">{act.points} pts</span>
                    </div>

                    <p className="text-sm sm:text-base font-medium text-academy-navy leading-snug">
                      {lang === 'ar' ? act.promptAr : act.promptEn}
                    </p>

                    {act.arabicCue && (
                      <div className="flex flex-wrap items-center gap-3 py-1">
                        <span className="font-arabic-content text-2xl text-academy-navy">
                          {act.arabicCue}
                        </span>
                        <ArabicAudioButton text={act.arabicCue} label="" />
                      </div>
                    )}

                    {(act.type === 'multiple_choice' ||
                      act.type === 'fill_blank' ||
                      act.type === 'reading') &&
                      act.options && (
                        <div className="grid gap-2">
                          {act.options.map((opt) => {
                            const picked = selectedAnswers[act.id] === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={submitted}
                                onClick={() =>
                                  setSelectedAnswers((p) => ({ ...p, [act.id]: opt }))
                                }
                                className={`text-start px-4 py-3 min-h-[44px] rounded-[10px] border text-sm transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 ${
                                  picked
                                    ? 'border-academy-emerald bg-academy-emerald/10 font-medium text-academy-navy'
                                    : 'border-academy-border bg-academy-surface text-academy-ink hover:border-academy-border-strong'
                                }`}
                              >
                                <span>{opt}</span>
                                {picked && (
                                  <CheckCircle2 className="w-4 h-4 text-academy-emerald shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}

                    {act.type === 'word_order' && act.orderedTokens && (
                      <div className="space-y-3">
                        <div className="min-h-[54px] p-3.5 rounded-[12px] border border-dashed border-academy-border-strong bg-academy-surface flex flex-wrap gap-2 items-center font-arabic-content">
                          {(wordOrders[act.id] || []).length === 0 ? (
                            <span className="text-xs text-academy-subtle font-sans">
                              {lang === 'ar' ? 'اختر الكلمات بالترتيب:' : 'Tap words in order:'}
                            </span>
                          ) : (
                            (wordOrders[act.id] || []).map((tok, i) => (
                              <button
                                key={`${tok}_${i}`}
                                type="button"
                                onClick={() =>
                                  setWordOrders((prev) => ({
                                    ...prev,
                                    [act.id]: (prev[act.id] || []).filter((_, k) => k !== i),
                                  }))
                                }
                                className="px-3.5 py-2 rounded-[10px] bg-academy-navy text-white text-base cursor-pointer hover:bg-academy-navy-light transition-colors"
                              >
                                {tok}
                              </button>
                            ))
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2 font-arabic-content">
                          {[...act.orderedTokens].reverse().map((tok) => {
                            const used = (wordOrders[act.id] || []).includes(tok);
                            return (
                              <button
                                key={tok}
                                type="button"
                                disabled={used || submitted}
                                onClick={() =>
                                  setWordOrders((prev) => ({
                                    ...prev,
                                    [act.id]: [...(prev[act.id] || []), tok],
                                  }))
                                }
                                className="px-3.5 py-2 rounded-[10px] border border-academy-border bg-academy-surface text-base disabled:opacity-35 hover:border-academy-emerald transition-colors cursor-pointer"
                              >
                                {tok}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {act.type === 'matching' && act.matchPairs && (
                      <div className="space-y-2.5">
                        {act.matchPairs.map((pair) => (
                          <div key={pair.leftAr} className="grid sm:grid-cols-2 gap-2.5 items-center">
                            <div className="px-3.5 py-2.5 rounded-[10px] bg-academy-surface border border-academy-border font-arabic-content text-lg text-academy-navy">
                              {pair.leftAr}
                            </div>
                            <select
                              disabled={submitted}
                              value={matchSelections[act.id]?.[pair.leftAr] || ''}
                              onChange={(e) =>
                                setMatchSelections((prev) => ({
                                  ...prev,
                                  [act.id]: {
                                    ...(prev[act.id] || {}),
                                    [pair.leftAr]: e.target.value,
                                  },
                                }))
                              }
                              className="px-3.5 py-2.5 min-h-[44px] rounded-[10px] border border-academy-border bg-academy-surface text-sm text-academy-navy focus:border-academy-emerald focus:outline-none"
                            >
                              <option value="">
                                {lang === 'ar' ? 'اختر المعنى...' : 'Select meaning…'}
                              </option>
                              {act.matchPairs!.map((opt) => (
                                <option key={opt.rightEn} value={opt.rightEn}>
                                  {opt.rightEn}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    )}

                    {act.type === 'writing' && (
                      <textarea
                        rows={3}
                        disabled={submitted}
                        value={writingResponses[act.id] || ''}
                        onChange={(e) =>
                          setWritingResponses((prev) => ({ ...prev, [act.id]: e.target.value }))
                        }
                        placeholder={
                          lang === 'ar'
                            ? 'اكتب جملتك بالعربية الفصحى...'
                            : 'Write your short Arabic sentence…'
                        }
                        className="w-full rounded-[10px] border border-academy-border bg-academy-surface p-3.5 text-base font-arabic-content focus:border-academy-emerald focus:outline-none focus:ring-2 focus:ring-academy-emerald/15"
                      />
                    )}

                    {submitted && (
                      <div
                        className={`text-xs leading-relaxed pt-3 border-t border-academy-border ${
                          isCorrect ? 'text-academy-success' : 'text-academy-error'
                        }`}
                      >
                        <strong>
                          {isCorrect
                            ? lang === 'ar'
                              ? 'صحيح — '
                              : 'Correct — '
                            : lang === 'ar'
                            ? 'راجع — '
                            : 'Review — '}
                        </strong>
                        {lang === 'ar' ? act.explanationAr : act.explanationEn}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!submitted && (
              <div className="pt-4 border-t border-academy-border flex flex-wrap items-center justify-between gap-3">
                <Button variant="outline" size="sm" onClick={() => setTab('study')}>
                  {lang === 'ar' ? 'مراجعة النص' : 'Review Passage'}
                </Button>
                <Button variant="secondary" size="md" disabled={saving} onClick={handleGrade}>
                  {saving
                    ? lang === 'ar'
                      ? 'جارٍ التقييم...'
                      : 'Grading…'
                    : lang === 'ar'
                    ? 'إرسال الإجابات وإكمال الدرس'
                    : 'Submit Answers & Complete'}
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Collapsible Personal Study Notes (localStorage only) */}
      <Card padding="none" className="overflow-hidden">
        <button
          type="button"
          onClick={() => setNotesOpen((v) => !v)}
          className="w-full px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-academy-canvas transition-colors cursor-pointer"
          aria-expanded={notesOpen}
        >
          <div className="flex items-center gap-2.5 text-sm font-medium text-academy-navy">
            <NotebookPen className="w-4 h-4 text-academy-emerald shrink-0" />
            <span>{lang === 'ar' ? 'ملاحظاتي الشخصية للدرس' : 'Personal Study Notes'}</span>
            {notesText.trim().length > 0 && (
              <span className="text-[11px] font-mono text-academy-subtle">
                ({notesText.trim().length})
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-academy-subtle">
            <span className="hidden sm:inline">
              {lang === 'ar' ? 'تُحفظ محلياً على جهازك' : 'Saved locally on this device'}
            </span>
            {notesOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>
        {notesOpen && (
          <div className="px-5 sm:px-6 pb-5 pt-1 border-t border-academy-border space-y-2">
            <Textarea
              rows={3}
              value={notesText}
              onChange={(e) => handleNotesChange(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'اكتب ملاحظاتك أو الكلمات التي تريد مراجعتها مع معلمك...'
                  : 'Write questions, tricky Arabic words, or grammar reminders for your next live class…'
              }
            />
          </div>
        )}
      </Card>

      {/* Previous / Next Lesson Navigation */}
      {(onPrevLesson || onNextLesson) && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div>
            {onPrevLesson && (
              <Button variant="outline" size="sm" onClick={onPrevLesson}>
                <ArrowLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                <span>{lang === 'ar' ? 'الدرس السابق' : 'Previous Lesson'}</span>
              </Button>
            )}
          </div>
          <div>
            {onNextLesson && (
              <Button variant="secondary" size="sm" onClick={onNextLesson}>
                <span>{lang === 'ar' ? 'الدرس التالي' : 'Next Lesson'}</span>
                <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
