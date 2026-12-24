import { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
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
import { Breadcrumb } from '@/src/components/ui/FormPrimitives';
import { TeacherCard } from '@/src/components/ui/CatalogCards';
import {
  DHAD_EASE,
  EditorialReveal,
  ScrollProgressRail,
} from '@/src/components/ui/MotionPrimitives';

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
  const isKids = program.targetAgeGroup === 'kids';
  const progCourses = courses.filter((c) => c.programId === program.id);
  const progLessons = lessons.filter((l) => progCourses.some((c) => c.id === l.courseId));
  const totalHours = progCourses.reduce((sum, c) => sum + (c.estimatedHours ?? 0), 0);

  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(
    progCourses[0]?.id || courses[0]?.id || null
  );

  const matchedTeachers = teachers.filter((tc) => {
    if (!tc.ageGroups || tc.ageGroups.length === 0) return true;
    if (program.targetAgeGroup === 'all') return true;
    return tc.ageGroups.includes(program.targetAgeGroup);
  });

  const outcomes = progCourses
    .map((c) => (lang === 'ar' ? c.summaryAr || c.summaryEn : c.summaryEn))
    .filter((s): s is string => Boolean(s));

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-academy-canvas text-academy-ink overflow-x-clip">
        {/* Clean 3-Zone Header with Scroll Progress Rail */}
        <header className="sticky top-0 z-30 bg-academy-canvas/90 backdrop-blur-md border-b border-academy-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm font-medium text-academy-muted hover:text-academy-navy transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              <span>{lang === 'ar' ? 'العودة إلى البرامج' : 'All Programs'}</span>
            </button>

            <button
              type="button"
              onClick={onBack}
              className="hidden sm:flex items-center gap-2.5 text-academy-navy whitespace-nowrap cursor-pointer"
            >
              <AcademyLogoMark size={26} />
              <span className="font-display-editorial font-bold text-lg leading-none">
                {t.brandName}
              </span>
            </button>

            <LanguageToggle />
          </div>
          <ScrollProgressRail />
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-20">
          <Breadcrumb
            items={[
              { label: t.brandName, onClick: onBack },
              { label: t.navPrograms, onClick: onBack },
              { label: lang === 'ar' ? program.titleAr : program.titleEn },
            ]}
          />

          {/* Editorial Split Hero with Andalusian Arched Frame */}
          <section className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: DHAD_EASE }}
                className="flex flex-wrap items-center gap-3 text-xs font-semibold text-academy-emerald"
              >
                <span className="w-7 h-px bg-academy-gold" aria-hidden="true" />
                <span>
                  {isKids
                    ? lang === 'ar'
                      ? 'الأطفال ٦–١٤ سنة · بإشراف ولي الأمر'
                      : 'Ages 6–14 · Parent-Linked Safety'
                    : lang === 'ar'
                    ? 'البالغون ١٥+ سنة · مسار أكاديمي'
                    : 'Ages 15+ · Academic MSA Track'}
                </span>
                <span className="text-academy-border-strong" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-academy-subtle">
                  {(program.levels || []).join(' – ')}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.78, delay: 0.08, ease: DHAD_EASE }}
                className="font-display-editorial text-[clamp(2.15rem,4vw,3.5rem)] font-bold text-academy-navy leading-[1.15]"
              >
                {lang === 'ar' ? program.titleAr : program.titleEn}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.68, delay: 0.16, ease: DHAD_EASE }}
                className="text-base sm:text-lg text-academy-muted leading-[1.75] max-w-2xl"
              >
                {lang === 'ar' ? program.descriptionAr : program.descriptionEn}
              </motion.p>

              {/* Minimal Scope Strip */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.24, ease: DHAD_EASE }}
                className="flex flex-wrap gap-x-7 gap-y-2.5 pt-4 border-t border-academy-border text-xs sm:text-sm text-academy-ink font-mono tabular-nums"
              >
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
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.64, delay: 0.32, ease: DHAD_EASE }}
                className="flex flex-wrap items-center gap-4 pt-2"
              >
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={isAuthenticated ? onOpenPortal : onStartPlacement}
                    className="group rounded-full px-8 shadow-[0_14px_30px_rgba(19,133,114,0.22)]"
                  >
                    <span>{isAuthenticated ? t.openPortal : t.startPlacement}</span>
                    <ArrowRight
                      className={`w-4 h-4 transition-transform duration-200 ${
                        lang === 'ar'
                          ? 'rotate-180 group-hover:-translate-x-1'
                          : 'group-hover:translate-x-1'
                      }`}
                    />
                  </Button>
                </motion.div>

                <div className="px-2 font-mono tabular-nums text-sm text-academy-subtle">
                  <span className="text-2xl font-semibold text-academy-navy">
                    ${program.priceUsd ?? 240}
                  </span>{' '}
                  <span>{lang === 'ar' ? 'كامل البرنامج' : 'full program'}</span>
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[440px]">
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -inset-2.5 -end-4 top-4 dhad-arch-frame border border-academy-gold/45 pointer-events-none"
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.12, ease: DHAD_EASE }}
                  className="relative dhad-arch-frame overflow-hidden aspect-[4/4.3] bg-academy-surface-muted shadow-[0_26px_60px_rgba(20,36,58,0.14)]"
                >
                  <img
                    src={isKids ? ACADEMY_IMAGES.kids : ACADEMY_IMAGES.adults}
                    alt={lang === 'ar' ? program.titleAr : program.titleEn}
                    className={`w-full h-full object-cover ${isKids ? 'object-top' : 'object-center'}`}
                    referrerPolicy="no-referrer"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-academy-navy/65 via-transparent to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-5 inset-x-6 flex items-center justify-between gap-2 text-xs text-white/95 font-medium">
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
                </motion.div>
              </div>
            </div>
          </section>

          {/* Hairline-Divided Outcomes & Study Format */}
          <EditorialReveal className="grid lg:grid-cols-12 gap-12 border-y border-academy-border py-14">
            <div className="lg:col-span-7 space-y-6">
              <h2 className="font-display-editorial text-2xl sm:text-3xl font-semibold text-academy-navy">
                {lang === 'ar' ? 'مخرجات التعلم الفعلية' : 'What You Will Build'}
              </h2>
              {outcomes.length === 0 ? (
                <p className="text-sm text-academy-muted">
                  {lang === 'ar'
                    ? 'تُحدَّث مخرجات التعلم عند نشر الدورات المرتبطة بهذا البرنامج.'
                    : 'Learning outcomes appear as courses in this program are published.'}
                </p>
              ) : (
                <ul className="divide-y divide-academy-border/80 border-t border-academy-border/80">
                  {outcomes.map((item, idx) => (
                    <li
                      key={idx}
                      className="py-4 flex items-start gap-3.5 text-sm sm:text-base text-academy-ink leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-academy-emerald shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6 lg:ps-10 lg:border-s border-academy-border">
              <h2 className="font-display-editorial text-2xl sm:text-3xl font-semibold text-academy-navy">
                {lang === 'ar' ? 'طريقة الدراسة والمتابعة' : 'How This Program Runs'}
              </h2>
              <div className="space-y-6 text-sm text-academy-muted">
                <div className="flex items-start gap-3.5">
                  <BookOpen className="w-4 h-4 text-academy-gold shrink-0 mt-1" />
                  <span className="leading-relaxed">
                    {lang === 'ar'
                      ? 'تعلم ذاتي بنصوص عربية مشكولة وشرح باللغة الإنجليزية وأنشطة تصحيح تلقائي.'
                      : 'Self-paced Arabic passages with English explanations and auto-graded drills.'}
                  </span>
                </div>
                <div className="flex items-start gap-3.5">
                  <Users className="w-4 h-4 text-academy-emerald shrink-0 mt-1" />
                  <span className="leading-relaxed">
                    {lang === 'ar'
                      ? 'حصص مباشرة فردية أو جماعية صغيرة مع معلم معتمد ومُعيَّن من الأكاديمية.'
                      : 'Scheduled 1-to-1 or small group live sessions with academy-assigned educators.'}
                  </span>
                </div>
                <div className="flex items-start gap-3.5">
                  <Award className="w-4 h-4 text-academy-navy shrink-0 mt-1" />
                  <span className="leading-relaxed">
                    {lang === 'ar'
                      ? 'شهادة إتمام رسمية قابلة للتحقق العام عند اجتياز المتطلبات.'
                      : 'Publicly verifiable completion certificate upon meeting level requirements.'}
                  </span>
                </div>
              </div>
            </div>
          </EditorialReveal>

          {/* Animated Syllabus Accordion */}
          <section className="space-y-8">
            <EditorialReveal className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-3 text-xs font-semibold text-academy-emerald">
                <span className="w-7 h-px bg-academy-emerald" aria-hidden="true" />
                <span>{lang === 'ar' ? 'الوحدات المعتمدة' : 'Curriculum Map'}</span>
              </div>
              <h2 className="font-display-editorial text-3xl font-semibold text-academy-navy">
                {lang === 'ar' ? 'هيكل المنهج والوحدات' : 'Program Syllabus'}
              </h2>
              <p className="text-sm text-academy-subtle">
                {lang === 'ar'
                  ? 'استعرض الدورات والدروس المنشورة حالياً لهذا البرنامج.'
                  : 'Published courses and lessons currently structured under this program.'}
              </p>
            </EditorialReveal>

            {progCourses.length === 0 ? (
              <div className="bg-academy-surface border border-academy-border rounded-[20px] p-8 text-sm text-academy-muted">
                {lang === 'ar'
                  ? 'لا توجد دورات منشورة ضمن هذا البرنامج حالياً.'
                  : 'No published courses are linked to this program yet.'}
              </div>
            ) : (
              <div className="space-y-4">
                {progCourses.map((course) => {
                  const cLessons = progLessons.filter((l) => l.courseId === course.id);
                  const open = expandedCourseId === course.id;
                  return (
                    <div
                      key={course.id}
                      className="bg-academy-surface border border-academy-border rounded-[22px] overflow-hidden shadow-[var(--shadow-soft)]"
                    >
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setExpandedCourseId(open ? null : course.id)}
                        className="w-full px-6 sm:px-7 py-5 sm:py-6 flex items-center justify-between gap-4 text-start hover:bg-academy-canvas/50 transition-colors cursor-pointer"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="text-xs font-mono tabular-nums text-academy-emerald font-semibold">
                            CEFR {course.levelCode} · v{course.curriculumVersion} ·{' '}
                            {cLessons.length} {lang === 'ar' ? 'دروس' : 'lessons'}
                            {course.estimatedHours ? ` · ${course.estimatedHours}h` : ''}
                          </div>
                          <h3 className="font-display-editorial font-semibold text-academy-navy text-xl">
                            {lang === 'ar' ? course.titleAr : course.titleEn}
                          </h3>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 text-academy-subtle shrink-0 transition-transform duration-300 ${
                            open ? 'rotate-180 text-academy-emerald' : ''
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.34, ease: DHAD_EASE }}
                            className="overflow-hidden border-t border-academy-border"
                          >
                            <div className="divide-y divide-academy-border bg-academy-canvas/45">
                              {cLessons.map((lesson, lessonIdx) => (
                                <div
                                  key={lesson.id}
                                  className="group px-6 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 hover:bg-academy-surface/90 transition-colors"
                                >
                                  <div className="flex items-center gap-4 min-w-0">
                                    {lesson.isFreePreview ? (
                                      <button
                                        type="button"
                                        onClick={() => onPreviewLesson(lesson)}
                                        className="relative w-16 h-12 rounded-[10px] overflow-hidden shrink-0 border border-academy-border bg-academy-surface-muted cursor-pointer"
                                        aria-label={lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                                      >
                                        <img
                                          src={getPreviewImageForLesson(lesson, lessonIdx)}
                                          alt=""
                                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                          referrerPolicy="no-referrer"
                                        />
                                        <div className="absolute inset-0 bg-academy-navy/35 flex items-center justify-center">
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
                                      <div className="text-sm font-semibold text-academy-navy truncate">
                                        {lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                                      </div>
                                      <div className="text-xs text-academy-subtle">
                                        {lang === 'ar'
                                          ? lesson.moduleTitleAr
                                          : lesson.moduleTitleEn}{' '}
                                        ·{' '}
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
                                      className="rounded-full"
                                    >
                                      <Play className="w-3.5 h-3.5" />
                                      <span>{t.freePreview}</span>
                                    </Button>
                                  ) : (
                                    <span className="text-xs text-academy-subtle">
                                      {lang === 'ar'
                                        ? 'متاح بعد التسجيل'
                                        : 'Included on enrollment'}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Assigned Educators */}
          {matchedTeachers.length > 0 && (
            <EditorialReveal>
              <section className="space-y-8">
                <div className="space-y-2 max-w-2xl">
                  <h2 className="font-display-editorial text-3xl font-semibold text-academy-navy">
                    {lang === 'ar'
                      ? 'المعلمون المختصون بهذا المسار'
                      : 'Educators Teaching This Track'}
                  </h2>
                  <p className="text-sm text-academy-subtle">
                    {lang === 'ar'
                      ? 'تُعيّن الأكاديمية المعلم المناسب وفق مستوى الطالب وفئته العمرية وتوقيته.'
                      : 'The academy assigns educators based on learner age group, CEFR level, and schedule.'}
                  </p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {matchedTeachers.map((tc) => (
                    <TeacherCard key={tc.id} teacher={tc} />
                  ))}
                </div>
              </section>
            </EditorialReveal>
          )}

          {/* Quick FAQ */}
          <EditorialReveal>
            <section className="space-y-6 max-w-3xl">
              <h2 className="font-display-editorial text-2xl sm:text-3xl font-semibold text-academy-navy">
                {t.faqTitle}
              </h2>
              <div className="divide-y divide-academy-border border-y border-academy-border">
                {ACADEMY_FAQS.slice(0, 3).map((faq, idx) => (
                  <div key={idx} className="py-5 space-y-2">
                    <h3 className="text-sm sm:text-base font-semibold text-academy-navy">
                      {lang === 'ar' ? faq.qAr : faq.qEn}
                    </h3>
                    <p className="text-sm text-academy-muted leading-relaxed">
                      {lang === 'ar' ? faq.aAr : faq.aEn}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </EditorialReveal>
        </main>
      </div>
    </MotionConfig>
  );
}
