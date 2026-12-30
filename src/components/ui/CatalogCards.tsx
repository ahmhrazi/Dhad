import { ArrowRight, BookOpen, CheckCircle2, ChevronRight, Circle, Clock, Globe2, GraduationCap, Lock, PlayCircle } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { getTeacherAvatarFallback } from '@/src/data/seedCatalog';
import type { Course, Lesson, LessonProgress, Program, PublicTeacher } from '@/src/types/academy';
import { Button, ProgressBar } from '@/src/components/ui/AcademyUI';
import { Avatar } from '@/src/components/ui/FormPrimitives';
import { AlmLetterFace } from '@/src/components/ui/AlmMascots';

/* ---------------- Program Card (Full Academic Program) ---------------- */

export function ProgramCard({
  program,
  imageUrl,
  courseCount,
  lessonCount,
  onViewDetails,
  onPrimaryAction,
  primaryLabel,
}: {
  program: Program;
  imageUrl: string;
  courseCount: number;
  lessonCount: number;
  onViewDetails: () => void;
  onPrimaryAction: () => void;
  primaryLabel: string;
}) {
  const { lang } = useI18n();
  const isKids = program.targetAgeGroup === 'kids';
  const trackLabel = isKids
    ? lang === 'ar'
      ? 'الأطفال ٦–١٤ سنة · بإشراف ولي الأمر'
      : 'Kids 6–14 · Parent-Linked'
    : program.targetAgeGroup === 'adults'
    ? lang === 'ar'
      ? 'البالغون ١٥+ سنة · مسار منظم'
      : 'Adults 15+ · Goal-Driven'
    : lang === 'ar'
    ? 'جميع الأعمار · العربية الفصحى'
    : 'All Ages · MSA';

  return (
    <article className="group sticker-card overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1.5">
      <button
        type="button"
        onClick={onViewDetails}
        className="relative block text-start aspect-[16/10] bg-academy-surface-muted overflow-hidden border-b border-academy-border cursor-pointer w-full"
        aria-label={lang === 'ar' ? `استعراض تفاصيل ${program.titleAr}` : `View details for ${program.titleEn}`}
      >
        <img
          src={imageUrl}
          alt={
            isKids
              ? 'Children learning Arabic letters with wooden blocks'
              : 'Adult Arabic textbook and notebook study desk'
          }
          className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
            isKids ? 'object-top' : 'object-center'
          }`}
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-academy-navy/70 via-academy-navy/15 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3 text-white pointer-events-none">
          <div className="text-xs font-medium tracking-wide drop-shadow-sm">
            {trackLabel}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-academy-gold-soft">
            {(program.levels || ['Pre-A1', 'A1', 'A2']).join(' – ')}
          </div>
        </div>
      </button>

      <div className="p-6 sm:p-7 flex flex-col flex-1 gap-4">
        <div className="space-y-2">
          <div className="text-xs font-medium text-academy-emerald">
            <span>{trackLabel}</span>
            <span className="mx-2 text-academy-border-strong" aria-hidden="true">·</span>
            <span className="text-academy-subtle font-mono tabular-nums">
              {(program.levels || ['Pre-A1', 'A1', 'A2']).join(' – ')}
            </span>
          </div>

          <h3 className="text-xl font-semibold text-academy-navy tracking-tight leading-snug">
            <button
              type="button"
              onClick={onViewDetails}
              className="text-start hover:text-academy-emerald transition-colors cursor-pointer"
            >
              {lang === 'ar' ? program.titleAr : program.titleEn}
            </button>
          </h3>

          <p className="text-sm text-academy-muted leading-relaxed line-clamp-3">
            {lang === 'ar' ? program.descriptionAr : program.descriptionEn}
          </p>
        </div>

        {/* Real Course/Lesson Scope Line */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-academy-subtle pt-1">
          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
            <BookOpen className="w-3.5 h-3.5 text-academy-emerald shrink-0" />
            <span>
              {courseCount} {lang === 'ar' ? 'دورات' : courseCount === 1 ? 'course' : 'courses'} ·{' '}
              {lessonCount} {lang === 'ar' ? 'دروس' : lessonCount === 1 ? 'lesson' : 'lessons'}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
            <Clock className="w-3.5 h-3.5 text-academy-subtle shrink-0" />
            <span>
              {program.estimatedWeeks ?? 24} {lang === 'ar' ? 'أسبوعاً' : 'weeks'}
            </span>
          </span>
        </div>

        <div className="mt-auto pt-5 border-t border-academy-border flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono tabular-nums">
            <span className="text-lg font-semibold text-academy-navy">
              ${program.priceUsd ?? 240}
            </span>
            <span className="text-xs text-academy-subtle ms-1.5">
              {lang === 'ar' ? 'كامل البرنامج' : 'full program'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onViewDetails}>
              <span>{lang === 'ar' ? 'التفاصيل والمنهج' : 'View Syllabus'}</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={onPrimaryAction}>
              <span>{primaryLabel}</span>
              <ArrowRight className={`w-3.5 h-3.5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ---------------- Course Card (Level / Course Unit) ---------------- */

const PLAY_CARD_TONES = [
  { key: 'sage', bg: 'bg-[#2F5D46]', text: 'text-white', sub: 'text-white/80', bar: 'bg-[#D9A81F]', badge: 'ا' },
  { key: 'gold', bg: 'bg-[#D9A81F]', text: 'text-[#1F2D27]', sub: 'text-[#1F2D27]/75', bar: 'bg-[#2F5D46]', badge: 'ب' },
  { key: 'coral', bg: 'bg-[#F27A5E]', text: 'text-white', sub: 'text-white/85', bar: 'bg-white', badge: 'ت' },
  { key: 'teal', bg: 'bg-[#2A9D8F]', text: 'text-white', sub: 'text-white/85', bar: 'bg-[#FCF1CC]', badge: 'ج' },
] as const;

export function CourseCard({
  course,
  lessons,
  progressList,
  hasFullAccess = true,
  playground = false,
  colorIndex = 0,
  onSelectLesson,
}: {
  course: Course;
  lessons: Lesson[];
  progressList: LessonProgress[];
  hasFullAccess?: boolean;
  playground?: boolean;
  colorIndex?: number;
  onSelectLesson: (lesson: Lesson) => void;
}) {
  const { lang } = useI18n();
  const doneCount = lessons.filter((l) =>
    progressList.some((p) => p.lessonId === l.id && p.status === 'completed')
  ).length;
  const pct = lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : 0;
  const tone = PLAY_CARD_TONES[colorIndex % PLAY_CARD_TONES.length];

  const firstArabicLetter = (() => {
    const raw = (course.titleAr || '').replace(/[^\u0621-\u064A]/g, '');
    return raw[0] || tone.badge;
  })();

  if (playground) {
    return (
      <div className="sticker-card overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1">
        {/* Section 06: Colored dashed header band with smiling letter medallion */}
        <div className={`play-flashcard rounded-b-none rounded-t-[24px] shadow-none ${tone.bg} ${tone.text} p-5 sm:p-6`}>
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className={`flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums font-bold ${tone.sub}`}>
                <span>CEFR {course.levelCode}</span>
                <span>·</span>
                <span>v{course.curriculumVersion}</span>
                {course.estimatedHours !== undefined && (
                  <>
                    <span>·</span>
                    <span>
                      {course.estimatedHours} {lang === 'ar' ? 'ساعة' : 'hrs'}
                    </span>
                  </>
                )}
              </div>
              <h3 className="font-display-editorial font-extrabold text-lg sm:text-xl leading-snug">
                {lang === 'ar' ? course.titleAr : course.titleEn}
              </h3>
              {(course.summaryEn || course.summaryAr) && (
                <p className={`text-xs leading-relaxed line-clamp-2 ${tone.sub}`}>
                  {lang === 'ar' ? course.summaryAr || course.summaryEn : course.summaryEn}
                </p>
              )}
            </div>
            <AlmLetterFace letter={firstArabicLetter} tone={tone.key} size="md" />
          </div>

          <div className="relative z-10 mt-4 space-y-1.5">
            <div className={`flex items-center justify-between text-[11px] font-bold tabular-nums ${tone.sub}`}>
              <span>
                {lang === 'ar'
                  ? `${doneCount} / ${lessons.length} دروس مكتملة`
                  : `${doneCount} / ${lessons.length} lessons completed`}
              </span>
              <span>{pct}%</span>
            </div>
            <div dir="ltr" className="h-2.5 w-full rounded-full bg-black/15 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${tone.bar}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 divide-y divide-[#EDE2C8] flex-1">
          {lessons.map((lesson) => {
            const lp = progressList.find((p) => p.lessonId === lesson.id);
            const isDone = lp?.status === 'completed';
            const isLocked = !hasFullAccess && !lesson.isFreePreview;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onSelectLesson(lesson)}
                className={`group/row w-full py-3 flex items-center justify-between gap-3 text-start hover:bg-[var(--play-ivory)]/80 px-2.5 -mx-2.5 rounded-[14px] transition-colors cursor-pointer ${
                  isLocked ? 'opacity-80' : ''
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isLocked ? (
                    <span className="w-7 h-7 rounded-full bg-[#FCF1CC] text-[#B5870E] flex items-center justify-center shrink-0">
                      <Lock className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        isDone
                          ? 'bg-[#E5EFE8] text-[#2F5D46]'
                          : 'bg-[var(--play-ivory)] text-[#A5A18F]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm text-[var(--play-ink)] font-bold truncate flex items-center gap-2">
                      <span className="truncate">
                        {lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                      </span>
                      {!hasFullAccess && lesson.isFreePreview && (
                        <span className="text-[10px] font-extrabold text-[#207B70] bg-[#E2F4F1] px-2 py-0.5 rounded-full shrink-0">
                          {lang === 'ar' ? 'مجاني' : 'Free'}
                        </span>
                      )}
                    </div>
                    {(lesson.moduleTitleEn || lesson.moduleTitleAr) && (
                      <div className="text-[11px] font-semibold text-[var(--play-muted)] truncate">
                        {lang === 'ar' ? lesson.moduleTitleAr : lesson.moduleTitleEn}
                      </div>
                    )}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums font-bold text-[var(--play-muted)] shrink-0">
                  <span>
                    {isLocked
                      ? lang === 'ar'
                        ? 'مقفول'
                        : 'Locked'
                      : lp
                      ? `${lp.bestScore}%`
                      : `${lesson.estimatedMinutes ?? 15}m`}
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 text-[var(--play-sage)]/50 group-hover/row:text-[var(--play-coral)] transition-transform duration-150 ${
                      lang === 'ar'
                        ? 'rotate-180 group-hover/row:-translate-x-0.5'
                        : 'group-hover/row:translate-x-0.5'
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="sticker-card p-5 sm:p-6 space-y-5 flex flex-col transition-all duration-200 hover:-translate-y-1">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
          <span className="text-academy-emerald font-medium">
            CEFR {course.levelCode} · v{course.curriculumVersion}
          </span>
          {course.estimatedHours !== undefined && (
            <span className="text-academy-subtle">
              {course.estimatedHours} {lang === 'ar' ? 'ساعة' : 'hrs'}
            </span>
          )}
        </div>
        <h3 className="font-semibold text-academy-navy text-base leading-snug">
          {lang === 'ar' ? course.titleAr : course.titleEn}
        </h3>
        {(course.summaryEn || course.summaryAr) && (
          <p className="text-xs text-academy-muted leading-relaxed">
            {lang === 'ar' ? course.summaryAr || course.summaryEn : course.summaryEn}
          </p>
        )}
      </div>

      <ProgressBar
        value={pct}
        label={
          lang === 'ar'
            ? `${doneCount} / ${lessons.length} دروس مكتملة`
            : `${doneCount} / ${lessons.length} lessons completed`
        }
      />

      <div className="divide-y divide-academy-border border-t border-academy-border flex-1">
        {lessons.map((lesson) => {
          const lp = progressList.find((p) => p.lessonId === lesson.id);
          const isDone = lp?.status === 'completed';
          const isLocked = !hasFullAccess && !lesson.isFreePreview;
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => onSelectLesson(lesson)}
              className={`group/row w-full py-3.5 flex items-center justify-between gap-3 text-start hover:bg-academy-canvas px-2.5 -mx-2.5 rounded-[10px] transition-colors cursor-pointer ${
                isLocked ? 'opacity-80' : ''
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {isLocked ? (
                  <Lock className="w-4 h-4 shrink-0 text-amber-600" />
                ) : (
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      isDone ? 'text-academy-success' : 'text-academy-border-strong'
                    }`}
                  />
                )}
                <div className="min-w-0">
                  <div className="text-sm text-academy-ink font-medium truncate flex items-center gap-2">
                    <span className="truncate">
                      {lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                    </span>
                    {!hasFullAccess && lesson.isFreePreview && (
                      <span className="text-[10px] font-semibold text-academy-emerald bg-academy-emerald/10 px-1.5 py-0.5 rounded shrink-0">
                        {lang === 'ar' ? 'مجاني' : 'Free'}
                      </span>
                    )}
                  </div>
                  {(lesson.moduleTitleEn || lesson.moduleTitleAr) && (
                    <div className="text-[11px] text-academy-subtle truncate">
                      {lang === 'ar' ? lesson.moduleTitleAr : lesson.moduleTitleEn}
                    </div>
                  )}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-academy-subtle shrink-0">
                <span>
                  {isLocked
                    ? lang === 'ar'
                      ? 'مقفول'
                      : 'Locked'
                    : lp
                    ? `${lp.bestScore}%`
                    : `${lesson.estimatedMinutes ?? 15}m`}
                </span>
                <ChevronRight
                  className={`w-3.5 h-3.5 text-academy-border-strong group-hover/row:text-academy-emerald transition-transform duration-150 ${
                    lang === 'ar'
                      ? 'rotate-180 group-hover/row:-translate-x-0.5'
                      : 'group-hover/row:translate-x-0.5'
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Teacher Profile Card (Academy-Assigned) ---------------- */

export function TeacherCard({
  teacher,
  showTrackNote = true,
}: {
  teacher: PublicTeacher;
  showTrackNote?: boolean;
}) {
  const { lang } = useI18n();
  const resolvedAvatar = getTeacherAvatarFallback(teacher);
  const trackText = (teacher.ageGroups || [])
    .map((g) => (g === 'kids' ? (lang === 'ar' ? 'الأطفال' : 'Kids') : lang === 'ar' ? 'البالغون' : 'Adults'))
    .join(' · ');

  return (
    <article className="group sticker-card p-6 flex flex-col gap-5 transition-all duration-200 hover:-translate-y-1.5">
      <div className="flex items-center gap-4">
        {resolvedAvatar ? (
          <div className="w-16 h-[74px] arch-sm overflow-hidden border-[3px] border-white bg-[var(--gold-soft)] shrink-0 shadow-[var(--shadow-sm)] transition-all duration-200 group-hover:scale-105">
            <img
              src={resolvedAvatar}
              alt={teacher.displayName}
              className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.06]"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : (
          <Avatar name={teacher.displayName} size="lg" />
        )}
        <div className="min-w-0 space-y-0.5">
          <h3 className="font-semibold text-academy-navy truncate group-hover:text-academy-emerald transition-colors">
            {teacher.displayName}
          </h3>
          <p className="text-xs font-medium text-academy-emerald leading-snug">
            {lang === 'ar' ? teacher.titleAr : teacher.titleEn}
          </p>
          {showTrackNote && (
            <p className="text-[11px] text-academy-subtle">
              {lang === 'ar' ? 'معلم معتمد ومُعيَّن من الأكاديمية' : 'Academy-assigned educator'}
            </p>
          )}
        </div>
      </div>

      <p className="text-sm text-academy-muted leading-relaxed flex-1">
        {lang === 'ar' ? teacher.bioAr : teacher.bioEn}
      </p>

      <div className="pt-4 border-t border-academy-border space-y-2 text-xs text-academy-subtle">
        <div className="flex items-start gap-2 text-academy-ink font-medium">
          <GraduationCap className="w-4 h-4 text-academy-gold shrink-0 mt-0.5 transition-transform duration-200 group-hover:scale-110" />
          <span>{teacher.qualification}</span>
        </div>
        {teacher.languages && teacher.languages.length > 0 && (
          <div className="flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-academy-emerald shrink-0" />
            <span>{teacher.languages.join(' · ')}</span>
          </div>
        )}
        <div className="font-mono tabular-nums pt-0.5">
          {teacher.experienceYears ?? 5}+ {lang === 'ar' ? 'سنوات خبرة' : 'yrs exp'}
          {trackText && ` · ${trackText}`}
          {teacher.levels && teacher.levels.length > 0 && ` · ${teacher.levels.join(', ')}`}
        </div>
      </div>
    </article>
  );
}

/* ---------------- Visual Learning Path Node ---------------- */

export function LearningPathStep({
  index,
  title,
  meta,
  state,
  locked = false,
  isLast,
  onClick,
}: {
  index: number;
  title: string;
  meta: string;
  state: 'completed' | 'current' | 'upcoming';
  locked?: boolean;
  isLast: boolean;
  onClick: () => void;
}) {
  return (
    <div className="flex gap-3.5 items-stretch">
      <div className="flex flex-col items-center shrink-0">
        <button
          type="button"
          onClick={onClick}
          aria-label={`Open ${title}`}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 border ${
            locked
              ? 'bg-amber-50 border-amber-300 text-amber-600'
              : state === 'completed'
              ? 'bg-academy-success/12 border-academy-success/40 text-academy-success'
              : state === 'current'
              ? 'bg-academy-emerald border-academy-emerald text-white shadow-[var(--shadow-soft)]'
              : 'bg-academy-canvas border-academy-border-strong text-academy-subtle hover:border-academy-emerald'
          }`}
        >
          {locked ? (
            <Lock className="w-3.5 h-3.5" />
          ) : state === 'completed' ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : state === 'current' ? (
            <PlayCircle className="w-4 h-4" />
          ) : (
            <Circle className="w-3.5 h-3.5" />
          )}
        </button>
        {!isLast && (
          <div
            className={`w-px flex-1 my-1 ${
              state === 'completed' ? 'bg-academy-success/40' : 'bg-academy-border'
            }`}
          />
        )}
      </div>

      <button
        type="button"
        onClick={onClick}
        className={`flex-1 min-w-0 text-start pb-4 cursor-pointer group ${isLast ? 'pb-0' : ''}`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span
            className={`text-sm font-medium leading-snug group-hover:text-academy-emerald transition-colors ${
              state === 'current' ? 'text-academy-navy font-semibold' : 'text-academy-ink'
            }`}
          >
            <span className="font-mono tabular-nums text-xs text-academy-subtle me-1.5">
              {String(index + 1).padStart(2, '0')}.
            </span>
            {title}
          </span>
          <span className="text-[11px] font-mono tabular-nums text-academy-subtle shrink-0">
            {meta}
          </span>
        </div>
      </button>
    </div>
  );
}
