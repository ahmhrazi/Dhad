import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  NotebookPen,
  PenLine,
  RotateCcw,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { getActivitiesForLesson, SEED_VOCABULARY } from '@/src/data/seedCatalog';
import type { Lesson, LessonActivity } from '@/src/types/academy';
import { ArabicAudioButton, Button, ProgressBar } from '@/src/components/ui/AcademyUI';
import { Alert, Card, Tabs, Textarea } from '@/src/components/ui/FormPrimitives';
import { ArabicTracingCanvas } from '@/src/components/public/ArabicTracingCanvas';
import { AlmLetterFace } from '@/src/components/ui/AlmMascots';
import { getTextbookLesson } from '@/src/data/textbookLessons';
import { TextbookStudySections } from '@/src/components/learning/TextbookLessonSections';

const VOCAB_CARD_THEMES = [
  { bg: 'bg-[#2F5D46]', text: 'text-white', sub: 'text-white/80', divider: 'border-white/20' },
  { bg: 'bg-[#D9A81F]', text: 'text-[#1F2D27]', sub: 'text-[#1F2D27]/75', divider: 'border-[#1F2D27]/15' },
  { bg: 'bg-[#F27A5E]', text: 'text-white', sub: 'text-white/85', divider: 'border-white/25' },
  { bg: 'bg-[#2A9D8F]', text: 'text-white', sub: 'text-white/85', divider: 'border-white/20' },
] as const;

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
  const vocab = useMemo(() => SEED_VOCABULARY[lesson.id] || [], [lesson.id]);
  const textbookData = useMemo(() => getTextbookLesson(lesson.id), [lesson.id]);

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
  const [audioRate, setAudioRate] = useState<number>(0.85);
  const [tracingOpen, setTracingOpen] = useState<boolean>(
    isChildMode || lesson.levelCode === 'Pre-A1' || lesson.levelCode === 'A1'
  );

  // Build traceable targets (textbook letters & copy words when available, otherwise extracted from passage)
  const traceTargets = useMemo(() => {
    if (textbookData) {
      return [
        ...textbookData.traceLetters.map((ltr) => ({
          id: `tb_ltr_${ltr}`,
          label: ltr,
          text: ltr,
        })),
        ...textbookData.copyWords.map((word) => ({
          id: `tb_wrd_${word}`,
          label: word,
          text: word,
        })),
      ];
    }
    const lettersSeen = new Set<string>();
    const raw = (lesson.arabicPassage || '').replace(/[\u064B-\u065F\u0670\u0640]/g, '');
    for (const ch of raw) {
      if (/[\u0621-\u064A]/.test(ch)) {
        lettersSeen.add(ch);
        if (lettersSeen.size >= 8) break;
      }
    }
    const items = Array.from(lettersSeen).map((ltr) => ({
      id: `ltr_${ltr}`,
      label: ltr,
      text: ltr,
    }));
    vocab.slice(0, 3).forEach((card) => {
      const firstWord = card.arabic.split(/\s+/)[0];
      if (firstWord) {
        items.push({ id: `voc_${card.id}`, label: firstWord, text: firstWord });
      }
    });
    if (items.length === 0) {
      return [
        { id: 'ltr_dad', label: 'ض', text: 'ض' },
        { id: 'ltr_alif', label: 'أ', text: 'أ' },
        { id: 'ltr_ba', label: 'ب', text: 'ب' },
      ];
    }
    return items;
  }, [lesson.arabicPassage, vocab, textbookData]);

  const traceTargetsRef = useRef(traceTargets);
  traceTargetsRef.current = traceTargets;

  const [selectedTraceTarget, setSelectedTraceTarget] = useState<string>(
    traceTargets[0]?.text || 'ض'
  );

  // Reset interactive state & load lesson-scoped local notes when lesson changes
  useEffect(() => {
    setTab('study');
    setSelectedAnswers({});
    setWordOrders({});
    setWritingResponses({});
    setMatchSelections({});
    setSubmitted(false);
    setFinalScore(null);
    setSelectedTraceTarget(traceTargetsRef.current[0]?.text || 'ض');
    setTracingOpen(isChildMode || lesson.levelCode === 'Pre-A1' || lesson.levelCode === 'A1');
    try {
      setNotesText(localStorage.getItem(`gaa_note_${lesson.id}`) || '');
    } catch {
      setNotesText('');
    }
  }, [lesson.id, lesson.levelCode, isChildMode]);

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
            {/* Section 05: Teal Play "Lesson of the Day" Stage Card */}
            <div className="play-flashcard bg-[#2A9D8F] text-white p-6 sm:p-8 space-y-5 overflow-hidden">
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-start gap-5">
                <AlmLetterFace
                  letter={
                    (lesson.arabicPassage || '').replace(/[^\u0621-\u064A]/g, '')[0] || 'ب'
                  }
                  tone="teal"
                  size="lg"
                />
                <div className="space-y-2.5 flex-1 min-w-0">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#FCF1CC]">
                    {lang === 'ar' ? 'درس اليوم' : 'Lesson of the Day'}
                  </div>
                  <p
                    className={`font-arabic-content ${
                      isChildMode ? 'text-3xl sm:text-[36px]' : 'text-2xl sm:text-[30px]'
                    } leading-[2.05] text-white font-semibold`}
                  >
                    {lesson.arabicPassage}
                  </p>
                  {lesson.transliteration && (
                    <p className="text-sm text-white/85 italic leading-relaxed border-t border-white/25 pt-3">
                      {lesson.transliteration}
                    </p>
                  )}
                </div>
              </div>

              {lesson.arabicPassage && (
                <div className="relative z-10 bg-[#2F5D46] rounded-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 border-2 border-white/30 shadow-[0_4px_0_rgba(31,45,39,0.16)]">
                  <ArabicAudioButton
                    text={lesson.arabicPassage}
                    rate={audioRate}
                    size="md"
                    label={lang === 'ar' ? 'استمع إلى النص العربي' : 'Listen to Arabic Passage'}
                  />
                  <div
                    role="group"
                    aria-label={lang === 'ar' ? 'سرعة القراءة' : 'Reading speed'}
                    className="inline-flex items-center rounded-full bg-black/20 p-1 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setAudioRate(0.55)}
                      className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer font-bold ${
                        audioRate < 0.7
                          ? 'bg-[#D9A81F] text-[#1F2D27] shadow-sm'
                          : 'text-white/85 hover:text-white'
                      }`}
                    >
                      {lang === 'ar' ? 'بطيء' : 'Slow'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudioRate(0.85)}
                      className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer font-bold ${
                        audioRate >= 0.7
                          ? 'bg-[#D9A81F] text-[#1F2D27] shadow-sm'
                          : 'text-white/85 hover:text-white'
                      }`}
                    >
                      {lang === 'ar' ? 'عادي' : 'Normal'}
                    </button>
                  </div>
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

            {textbookData && (
              <TextbookStudySections
                data={textbookData}
                lang={lang}
                audioRate={audioRate}
              />
            )}

            {/* Interactive Letter & Word Tracing Practice Inside Lesson */}
            <div className="border-2 border-[#EDE2C8] rounded-[24px] bg-[#FAF3DF] overflow-hidden">
              <button
                type="button"
                aria-expanded={tracingOpen}
                onClick={() => setTracingOpen((v) => !v)}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-start hover:bg-[#F5EBD0] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 text-sm font-extrabold text-[#2F5D46]">
                  <PenLine className="w-4 h-4 text-[#2A9D8F] shrink-0" />
                  <span>
                    {lang === 'ar'
                      ? 'تدرّب على رسم حروف وكلمات الدرس باليد'
                      : 'Interactive Handwriting & Tracing Practice'}
                  </span>
                </div>
                {tracingOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#5A6B63] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#5A6B63] shrink-0" />
                )}
              </button>

              {tracingOpen && (
                <div className="px-5 pb-5 pt-2 border-t-2 border-[#EDE2C8] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {traceTargets.map((item) => {
                        const isPicked = selectedTraceTarget === item.text;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedTraceTarget(item.text)}
                            className={`px-4 py-1.5 rounded-full font-arabic-display text-lg font-bold transition-all cursor-pointer ${
                              isPicked
                                ? 'bg-[#2A9D8F] text-white shadow-[0_3px_0_rgba(32,123,112,0.35)]'
                                : 'bg-[#FFFDF6] border-2 border-[#EDE2C8] text-[#1F2D27] hover:border-[#2A9D8F]'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>

                    <ArabicAudioButton
                      text={selectedTraceTarget}
                      rate={audioRate}
                      label={lang === 'ar' ? 'نطق الحرف/الكلمة' : 'Hear target'}
                    />
                  </div>

                  <ArabicTracingCanvas letter={selectedTraceTarget} accentHex="#2A9D8F" />
                </div>
              )}
            </div>

            {vocab.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display-editorial text-lg font-extrabold text-[#1F2D27]">
                  {lang === 'ar' ? 'المفردات الأساسية' : 'Key Vocabulary'}
                </h2>
                {/* Section 06: Alternating Colored Dashed Flashcards */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {vocab.map((card, idx) => {
                    const theme = VOCAB_CARD_THEMES[idx % VOCAB_CARD_THEMES.length];
                    return (
                      <div
                        key={card.id}
                        className={`play-flashcard ${theme.bg} ${theme.text} p-6 space-y-2.5 transition-transform duration-150 hover:-translate-y-1`}
                      >
                        <div className="relative z-10 flex items-center justify-between gap-2">
                          <span className="font-arabic-display text-3xl font-extrabold leading-snug">
                            {card.arabic}
                          </span>
                          <ArabicAudioButton text={card.arabic} rate={audioRate} label="" />
                        </div>
                        <div className={`relative z-10 text-xs font-semibold italic ${theme.sub}`}>
                          {card.transliteration}
                        </div>
                        <div className="relative z-10 text-sm font-extrabold">
                          {card.meaningEn}
                        </div>
                        <div className={`relative z-10 font-arabic-content text-sm pt-2.5 border-t ${theme.divider} ${theme.sub}`}>
                          {card.exampleAr}
                        </div>
                      </div>
                    );
                  })}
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
