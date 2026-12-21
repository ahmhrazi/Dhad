import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Play,
  Users,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { ACADEMY_FAQS, ACADEMY_IMAGES, getPreviewImageForLesson } from '@/src/data/seedCatalog';
import type { Course, Lesson, Program, PublicTeacher } from '@/src/types/academy';
import { AcademyLogoMark, Button, LanguageToggle } from '@/src/components/ui/AcademyUI';
import { Breadcrumb, Card } from '@/src/components/ui/FormPrimitives';
import { TeacherCard } from '@/src/components/ui/CatalogCards';
import { InteractiveIconTile, Reveal } from '@/src/components/ui/MotionPrimitives';

interface ProgramDetailsViewProps {
  program: Program;
  courses: Course[];
  lessons: Lesson[];
  teachers: PublicTeacher[];
  isAuthenticated: boolean;
  onBack: () => void;
  onStartPlacement: () => void;
  onOpenPortal: () => void;
  onPreviewLesson: (lesson: Lesson) => void;
}

export function ProgramDetailsView({
  program,
  courses,
  lessons,
  teachers,
  isAuthenticated,
  onBack,
  onStartPlacement,
  onOpenPortal,
  onPreviewLesson,
}: ProgramDetailsViewProps) {
  const { lang, t } = useI18n();
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(courses[0]?.id || null);

  const isKids = program.targetAgeGroup === 'kids';
  const progCourses = courses.filter((c) => c.programId === program.id);
  const progLessons = lessons.filter((l) => progCourses.some((c) => c.id === l.courseId));
  const totalHours = progCourses.reduce((sum, c) => sum + (c.estimatedHours ?? 0), 0);

  const matchedTeachers = teachers.filter((tc) => {
    if (!tc.ageGroups || tc.ageGroups.length === 0) return true;
    if (program.targetAgeGroup === 'all') return true;
    return tc.ageGroups.includes(program.targetAgeGroup);
  });

  // Real outcomes derived strictly from the program's published courses (zero fabricated claims)
  const outcomes = progCourses
    .map((c) => (lang === 'ar' ? c.summaryAr || c.summaryEn : c.summaryEn))
    .filter((s): s is string => Boolean(s));

  return (
    <div className="min-h-screen bg-academy-canvas text-academy-ink">
      {/* Slim Top Navigation */}
      <header className="sticky top-0 z-30 bg-academy-surface/95 backdrop-blur-md border-b border-academy-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-academy-muted hover:text-academy-navy transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            <span>{lang === 'ar' ? 'العودة إلى البرامج' : 'All Programs'}</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 text-sm font-semibold text-academy-navy whitespace-nowrap">
            <AcademyLogoMark size={24} />
            <span>{t.brandName}</span>
          </div>
          <LanguageToggle />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-14">
        <Breadcrumb
          items={[
            { label: t.brandName, onClick: onBack },
            { label: t.navPrograms, onClick: onBack },
            { label: lang === 'ar' ? program.titleAr : program.titleEn },
          ]}
        />

        {/* Hero Split */}
        <section className="relative rounded-[24px] p-6 sm:p-8 lg:p-10 bg-academy-surface border border-academy-border shadow-[var(--shadow-card)] overflow-hidden">
          <div className="absolute inset-0 gaa-geo-pattern opacity-45 pointer-events-none" aria-hidden="true" />
          <div className="relative grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-5 gaa-hero-enter">
            <div className="text-xs font-medium text-academy-emerald">
              <span>
                {isKids
                  ? lang === 'ar'
                    ? 'الأطفال ٦–١٤ سنة · بإشراف ولي الأمر'
                    : 'Ages 6–14 · Parent-Linked Safety'
                  : lang === 'ar'
                  ? 'البالغون ١٥+ سنة · مسار أكاديمي'
                  : 'Ages 15+ · Academic MSA Track'}
              </span>
              <span className="mx-2 text-academy-border-strong" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-academy-subtle">
                {(program.levels || []).join(' – ')}
              </span>
            </div>

            <h1 className="text-[clamp(1.85rem,3.2vw,2.75rem)] font-semibold tracking-tight text-academy-navy leading-[1.18]">
              {lang === 'ar' ? program.titleAr : program.titleEn}
            </h1>

            <p className="text-base text-academy-muted leading-relaxed max-w-2xl">
              {lang === 'ar' ? program.descriptionAr : program.descriptionEn}
            </p>

            {/* Real Scope Strip */}
            <div className="flex flex-wrap gap-x-6 gap-y-2.5 pt-2 text-xs sm:text-sm text-academy-ink font-mono tabular-nums">
              <span className="inline-flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-academy-emerald shrink-0" />
                <span>
                  {progCourses.length} {lang === 'ar' ? 'دورات' : 'courses'} · {progLessons.length}{' '}
                  {lang === 'ar' ? 'دروس' : 'lessons'}
                </span>
              </span>
              {totalHours > 0 && (
                <span className="inline-flex items-center gap-2">
                  <Clock className="w-4 h-4 text-academy-emerald shrink-0" />
                  <span>
                    {totalHours} {lang === 'ar' ? 'ساعة تعليمية' : 'study hours'}
                  </span>
                </span>
              )}
              <span className="inline-flex items-center gap-2">
                <Calendar className="w-4 h-4 text-academy-emerald shrink-0" />
                <span>
                  {program.estimatedWeeks ?? 24} {lang === 'ar' ? 'أسبوعاً' : 'weeks pace'}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3">
              <Button
                size="lg"
                variant="secondary"
                onClick={isAuthenticated ? onOpenPortal : onStartPlacement}
              >
                <span>{isAuthenticated ? t.openPortal : t.startPlacement}</span>
                <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </Button>
              <div className="px-4 py-2 font-mono tabular-nums text-sm text-academy-subtle">
                <span className="text-xl font-semibold text-academy-navy">
                  ${program.priceUsd ?? 240}
                </span>{' '}
                <span>{lang === 'ar' ? 'كامل البرنامج (وضع تجريبي)' : 'full program (sandbox)'}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex gaa-hero-enter" style={{ animationDelay: '120ms' }}>
            <div className="group relative w-full rounded-[20px] overflow-hidden border border-academy-border bg-academy-surface-muted shadow-[var(--shadow-card)] min-h-[260px]">
              <img
                src={isKids ? ACADEMY_IMAGES.kids : ACADEMY_IMAGES.adults}
                alt={lang === 'ar' ? program.titleAr : program.titleEn}
                className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                  isKids ? 'object-top' : 'object-center'
                }`}
                referrerPolicy="no-referrer"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-academy-navy/55 via-transparent to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div className="absolute bottom-4 start-4 end-4 flex items-center justify-between gap-2 text-xs text-white/95 font-medium">
                <span>
                  {isKids
                    ? lang === 'ar'
                      ? 'مسار مخصص للأطفال'
                      : 'Kids MSA Edition'
                    : lang === 'ar'
                    ? 'مسار أكاديمي للبالغين'
                    : 'Adults MSA Edition'}
                </span>
                <span className="font-mono tabular-nums text-academy-gold">
                  {(program.levels || []).join(' – ')}
                </span>
              </div>
            </div>
          </div>
          </div>
        </section>

        {/* Learning Outcomes + Study Format */}
        <section className="grid lg:grid-cols-12 gap-8">
          <Reveal className="lg:col-span-7 flex">
            <Card className="w-full space-y-5">
              <div className="flex items-center gap-3 group">
                <InteractiveIconTile tone="emerald" size="sm">
                  <CheckCircle2 className="w-4 h-4" />
                </InteractiveIconTile>
                <h2 className="text-lg font-semibold text-academy-navy">
                  {lang === 'ar' ? 'مخرجات التعلم الفعلية' : 'What You Will Build'}
                </h2>
              </div>
              {outcomes.length === 0 ? (
                <p className="text-sm text-academy-muted">
                  {lang === 'ar'
                    ? 'تُحدَّث مخرجات التعلم عند نشر الدورات المرتبطة بهذا البرنامج.'
                    : 'Learning outcomes appear as courses in this program are published.'}
                </p>
              ) : (
                <ul className="space-y-3.5">
                  {outcomes.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-academy-ink leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-academy-emerald shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </Reveal>

          <Reveal delayMs={90} className="lg:col-span-5 flex">
            <Card className="w-full space-y-4">
              <h2 className="text-lg font-semibold text-academy-navy">
                {lang === 'ar' ? 'طريقة الدراسة والمتابعة' : 'How This Program Runs'}
              </h2>
              <div className="space-y-4 text-sm text-academy-muted">
                <div className="group flex items-start gap-3.5">
                  <InteractiveIconTile tone="gold" size="sm">
                    <BookOpen className="w-4 h-4" />
                  </InteractiveIconTile>
                  <span className="leading-relaxed pt-0.5">
                    {lang === 'ar'
                      ? 'تعلم ذاتي بنصوص عربية مشكولة وشرح باللغة الإنجليزية وأنشطة تصحيح تلقائي.'
                      : 'Self-paced Arabic passages with English explanations and auto-graded drills.'}
                  </span>
                </div>
                <div className="group flex items-start gap-3.5">
                  <InteractiveIconTile tone="navy" size="sm">
                    <Users className="w-4 h-4" />
                  </InteractiveIconTile>
                  <span className="leading-relaxed pt-0.5">
                    {lang === 'ar'
                      ? 'حصص مباشرة فردية أو جماعية صغيرة مع معلم معتمد ومُعيَّن من الأكاديمية.'
                      : 'Scheduled 1-to-1 or small group live sessions with academy-assigned educators.'}
                  </span>
                </div>
                <div className="group flex items-start gap-3.5">
                  <InteractiveIconTile tone="emerald" size="sm">
                    <Award className="w-4 h-4" />
                  </InteractiveIconTile>
                  <span className="leading-relaxed pt-0.5">
                    {lang === 'ar'
                      ? 'شهادة إتمام رسمية قابلة للتحقق العام عند اجتياز المتطلبات.'
                      : 'Publicly verifiable completion certificate upon meeting level requirements.'}
                  </span>
                </div>
              </div>
            </Card>
          </Reveal>
        </section>

        {/* Versioned Syllabus (Courses & Lessons Accordion) */}
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold text-academy-navy tracking-tight">
              {lang === 'ar' ? 'هيكل المنهج والوحدات' : 'Program Syllabus'}
            </h2>
            <p className="text-sm text-academy-subtle">
              {lang === 'ar'
                ? 'استعرض الدورات والدروس المنشورة في قاعدة البيانات لهذا البرنامج.'
                : 'Published courses and lessons currently structured under this program.'}
            </p>
          </div>

          {progCourses.length === 0 ? (
            <Card>
              <p className="text-sm text-academy-muted">
                {lang === 'ar'
                  ? 'لا توجد دورات منشورة ضمن هذا البرنامج حالياً.'
                  : 'No published courses are linked to this program yet.'}
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {progCourses.map((course) => {
                const cLessons = progLessons.filter((l) => l.courseId === course.id);
                const open = expandedCourseId === course.id;
                return (
                  <Card key={course.id} padding="none" className="overflow-hidden gaa-card-lift">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setExpandedCourseId(open ? null : course.id)}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-start hover:bg-academy-canvas/60 transition-colors cursor-pointer"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-xs font-mono tabular-nums text-academy-emerald font-medium">
                          CEFR {course.levelCode} · v{course.curriculumVersion} ·{' '}
                          {cLessons.length} {lang === 'ar' ? 'دروس' : 'lessons'}
                          {course.estimatedHours ? ` · ${course.estimatedHours}h` : ''}
                        </div>
                        <h3 className="font-semibold text-academy-navy text-base">
                          {lang === 'ar' ? course.titleAr : course.titleEn}
                        </h3>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-academy-subtle shrink-0 transition-transform duration-200 ${
                          open ? 'rotate-180 text-academy-emerald' : ''
                        }`}
                      />
                    </button>

                    {open && (
                      <div className="border-t border-academy-border divide-y divide-academy-border bg-academy-canvas/40 animate-gaa-in">
                        {cLessons.map((lesson, lessonIdx) => (
                          <div
                            key={lesson.id}
                            className="group px-6 py-4 flex flex-wrap items-center justify-between gap-3 hover:bg-academy-surface/80 transition-colors"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              {lesson.isFreePreview ? (
                                <button
                                  type="button"
                                  onClick={() => onPreviewLesson(lesson)}
                                  className="relative w-16 h-12 rounded-[8px] overflow-hidden shrink-0 border border-academy-border bg-academy-surface-muted cursor-pointer"
                                  aria-label={lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                                >
                                  <img
                                    src={getPreviewImageForLesson(lesson, lessonIdx)}
                                    alt=""
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="absolute inset-0 bg-academy-navy/30 flex items-center justify-center">
                                    <span className="w-6 h-6 rounded-full bg-white/95 text-academy-navy flex items-center justify-center shadow-sm">
                                      <Play className="w-3 h-3 fill-current ms-0.5" />
                                    </span>
                                  </div>
                                </button>
                              ) : (
                                <div className="w-10 h-10 rounded-[10px] bg-academy-navy/5 border border-academy-border flex items-center justify-center text-xs font-mono tabular-nums text-academy-subtle shrink-0">
                                  {String(lessonIdx + 1).padStart(2, '0')}
                                </div>
                              )}
                              <div className="space-y-0.5 min-w-0">
                                <div className="text-sm font-medium text-academy-navy truncate">
                                  {lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                                </div>
                                <div className="text-xs text-academy-subtle">
                                  {lang === 'ar' ? lesson.moduleTitleAr : lesson.moduleTitleEn} ·{' '}
                                  <span className="font-mono tabular-nums">
                                    {lesson.estimatedMinutes ?? 15} min
                                  </span>
                                </div>
                              </div>
                            </div>
                            {lesson.isFreePreview ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onPreviewLesson(lesson)}
                              >
                                <Play className="w-3.5 h-3.5" />
                                <span>{t.freePreview}</span>
                              </Button>
                            ) : (
                              <span className="text-xs text-academy-subtle">
                                {lang === 'ar' ? 'متاح بعد التسجيل' : 'Included on enrollment'}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        {/* Assigned Educators */}
        {matchedTeachers.length > 0 && (
          <Reveal>
            <section className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold text-academy-navy tracking-tight">
                  {lang === 'ar' ? 'المعلمون المختصون بهذا المسار' : 'Educators Teaching This Track'}
                </h2>
                <p className="text-sm text-academy-subtle">
                  {lang === 'ar'
                    ? 'تُعيّن الأكاديمية المعلم المناسب وفق مستوى الطالب وفئته العمرية وتوقيته.'
                    : 'The academy assigns educators based on learner age group, CEFR level, and schedule.'}
                </p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {matchedTeachers.map((tc) => (
                  <TeacherCard key={tc.id} teacher={tc} />
                ))}
              </div>
            </section>
          </Reveal>
        )}

        {/* Quick FAQ */}
        <Reveal>
          <section className="space-y-4 max-w-3xl">
            <h2 className="text-xl font-semibold text-academy-navy tracking-tight">{t.faqTitle}</h2>
            <div className="divide-y divide-academy-border border-y border-academy-border">
              {ACADEMY_FAQS.slice(0, 3).map((faq, idx) => (
                <div key={idx} className="py-4 space-y-1.5">
                  <h3 className="text-sm font-semibold text-academy-navy">
                    {lang === 'ar' ? faq.qAr : faq.qEn}
                  </h3>
                  <p className="text-sm text-academy-muted leading-relaxed">
                    {lang === 'ar' ? faq.aAr : faq.aEn}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>
      </main>
    </div>
  );
}
