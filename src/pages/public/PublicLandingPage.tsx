import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUp,
  Award,
  Calendar,
  ChevronDown,
  Globe2,
  LogOut,
  Mail,
  Menu,
  Play,
  Quote,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import {
  ACADEMY_FAQS,
  ACADEMY_IMAGES,
  getPreviewImageForLesson,
  SEED_COURSES,
  SEED_LESSONS,
  SEED_PLANS,
  SEED_PROGRAMS,
  SEED_PUBLIC_TEACHERS,
  SEED_TESTIMONIALS,
} from '@/src/data/seedCatalog';
import { verifyPublicCertificate } from '@/src/services/academyService';
import type {
  Course,
  Lesson,
  Plan,
  Program,
  PublicCertificate,
  PublicTeacher,
  Testimonial,
} from '@/src/types/academy';
import {
  AcademyLogoMark,
  ArabicAudioButton,
  Button,
  LanguageToggle,
  Modal,
} from '@/src/components/ui/AcademyUI';
import { Alert, Drawer, Input, Select } from '@/src/components/ui/FormPrimitives';
import { ProgramCard, TeacherCard } from '@/src/components/ui/CatalogCards';
import {
  DHAD_EASE,
  EditorialReveal,
  KineticMarquee,
  ParallaxFrame,
  ScrollProgressRail,
} from '@/src/components/ui/MotionPrimitives';
import { ProgramDetailsView } from '@/src/components/public/ProgramDetailsView';
import { DhadMascot } from '@/src/components/ui/DhadMascot';
import { ArabicLetterPlayground } from '@/src/components/public/ArabicLetterPlayground';
import { PWAInstallButton } from '@/src/components/ui/PWAComponents';

interface PublicLandingPageProps {
  programs: Program[];
  courses: Course[];
  lessons: Lesson[];
  teachers: PublicTeacher[];
  plans: Plan[];
  testimonials?: Testimonial[];
  isAuthenticated: boolean;
  isAdmin?: boolean;
  userEmail?: string;
  onSignIn: () => void;
  onSignUp?: () => void;
  onSignOut?: () => void;
  onOpenPortal: () => void;
  onOpenAdmin?: () => void;
  onOpenGuide?: () => void;
  onStartPlacement: () => void;
  onSelectPlan: (plan: Plan) => void;
}

export function PublicLandingPage({
  programs,
  courses,
  lessons,
  teachers,
  plans,
  testimonials = [],
  isAuthenticated,
  isAdmin = false,
  userEmail,
  onSignIn,
  onSignUp,
  onSignOut,
  onOpenPortal,
  onOpenAdmin,
  onOpenGuide,
  onStartPlacement,
  onSelectPlan,
}: PublicLandingPageProps) {
  const triggerSignUp = onSignUp ?? onSignIn;
  const { lang, t } = useI18n();
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [ageFilter, setAgeFilter] = useState<'all' | 'kids' | 'adults'>('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [programSearch, setProgramSearch] = useState('');
  const [activeJourneyIdx, setActiveJourneyIdx] = useState(0);
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);
  const [showMobileDock, setShowMobileDock] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [certCode, setCertCode] = useState('');
  const [certLoading, setCertLoading] = useState(false);
  const [certResult, setCertResult] = useState<PublicCertificate | null | 'not_found'>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [policyModal, setPolicyModal] = useState<'privacy' | 'safety' | 'terms' | null>(null);
  const [previewLesson, setPreviewLesson] = useState<Lesson | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hero scroll parallax & smart mobile CTA visibility
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollY } = useScroll();
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScroll, [0, 1], [0, 64]);
  const heroFloatY = useTransform(heroScroll, [0, 1], [0, -36]);
  const heroScale = useTransform(heroScroll, [0, 1], [1, 1.07]);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const docHeight = document.documentElement.scrollHeight;
    const nearBottom = docHeight > 0 && latest + window.innerHeight > docHeight - 480;
    const shouldShowDock = latest > 420 && !nearBottom;
    if (shouldShowDock !== showMobileDock) {
      setShowMobileDock(shouldShowDock);
    }
    const shouldShowTop = latest > 420;
    if (shouldShowTop !== showScrollTop) {
      setShowScrollTop(shouldShowTop);
    }
  });

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayPrograms =
    programs.length > 0
      ? programs.filter((p) => p.status === 'published')
      : (SEED_PROGRAMS as Program[]);
  const displayCourses =
    courses.length > 0
      ? courses.filter((c) => c.status === 'published')
      : (SEED_COURSES as Course[]);
  const displayLessons =
    lessons.length > 0
      ? lessons.filter((l) => l.status === 'published')
      : (SEED_LESSONS as Lesson[]);
  const displayTeachers =
    teachers.length > 0
      ? teachers.filter((tc) => tc.status === 'active')
      : SEED_PUBLIC_TEACHERS;
  const displayPlans =
    plans.length > 0 ? plans.filter((pl) => pl.status === 'active') : SEED_PLANS;
  const publishedTestimonials = testimonials.filter((tst) => tst.status === 'published');
  const displayTestimonials =
    publishedTestimonials.length > 0
      ? publishedTestimonials
      : (SEED_TESTIMONIALS as Testimonial[]);

  useEffect(() => {
    if (activeTestimonialIdx >= displayTestimonials.length) {
      setActiveTestimonialIdx(0);
    }
  }, [activeTestimonialIdx, displayTestimonials.length]);

  const activeTestimonial =
    displayTestimonials[activeTestimonialIdx] ?? displayTestimonials[0] ?? null;
  const previewLessons = displayLessons.filter((l) => l.isFreePreview).slice(0, 3);

  const availableLevels = useMemo(() => {
    const set = new Set<string>();
    displayPrograms.forEach((p) => (p.levels || []).forEach((lvl) => set.add(lvl)));
    return Array.from(set);
  }, [displayPrograms]);

  const filteredPrograms = useMemo(() => {
    const q = programSearch.trim().toLowerCase();
    return displayPrograms.filter((p) => {
      if (ageFilter !== 'all' && p.targetAgeGroup !== 'all' && p.targetAgeGroup !== ageFilter) {
        return false;
      }
      if (levelFilter !== 'all' && !(p.levels || []).includes(levelFilter)) {
        return false;
      }
      if (q) {
        const hay = `${p.titleEn} ${p.titleAr} ${p.descriptionEn || ''} ${p.descriptionAr || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [displayPrograms, ageFilter, levelFilter, programSearch]);

  const navLinks = [
    { href: '#programs', label: t.navPrograms },
    { href: '#methodology', label: t.navMethodology },
    { href: '#teachers', label: t.navTeachers },
    { href: '#pricing', label: t.navPricing },
    { href: '#verify', label: t.navVerify },
  ];

  const marqueeItems =
    lang === 'ar'
      ? [
          { primary: 'الفَصَاحَة', secondary: 'ELOQUENCE' },
          { primary: 'القِرَاءَةُ', secondary: 'READING' },
          { primary: 'الكِتَابَةُ', secondary: 'SCRIPT' },
          { primary: 'الِاسْتِمَاعُ', secondary: 'LISTENING' },
          { primary: 'الحِوَارُ', secondary: 'DIALOGUE' },
          { primary: 'الإِتْقَانُ', secondary: 'MASTERY' },
        ]
      : [
          { primary: 'الفَصَاحَة', secondary: 'ELOQUENCE' },
          { primary: 'القِرَاءَةُ', secondary: 'READING' },
          { primary: 'الكِتَابَةُ', secondary: 'SCRIPT' },
          { primary: 'الِاسْتِمَاعُ', secondary: 'LISTENING' },
          { primary: 'الحِوَارُ', secondary: 'DIALOGUE' },
          { primary: 'الإِتْقَانُ', secondary: 'MASTERY' },
        ];

  const journeySteps =
    lang === 'ar'
      ? [
          {
            num: '01',
            title: 'تحديد المستوى والهدف',
            desc: 'أجرِ اختباراً تشخيصياً هادئاً لتحديد نقطة بدايتك الدقيقة وفق مستويات الإطار الأوروبي CEFR.',
            caption: 'البداية الذكية · تقييم شامل في دقائق',
            image: ACADEMY_IMAGES.heritageArch,
          },
          {
            num: '02',
            title: 'اختيار المسار المناسب',
            desc: 'التحق بمسار الأطفال أو البالغين الموثّق بإصدار منهج واضح وخريطة دروس لا تتبدل فجأة.',
            caption: 'منهجية متدرجة · الأطفال والبالغون',
            image: ACADEMY_IMAGES.kids,
          },
          {
            num: '03',
            title: 'التعلم الذاتي المريح',
            desc: 'ادرس نصوصاً عربية مشكولة مع شرح إنجليزي سلس ونطق صوتي واضح وبطاقات مفردات منظمة.',
            caption: 'قراءة مشكولة · نطق عربي أصيل',
            image: ACADEMY_IMAGES.atelier,
          },
          {
            num: '04',
            title: 'التدريب والتصحيح البشري',
            desc: 'طبّق الفهم عبر أنشطة تفاعلية وواجبات يراجعها المعلم شخصياً بتوجيه دقيق ومشجع.',
            caption: 'تفاعل مستمر · تغذية راجعة من المعلم',
            image: ACADEMY_IMAGES.previewReading,
          },
          {
            num: '05',
            title: 'الحصص المباشرة الحيّة',
            desc: 'التقِ بمعلمك المعيّن من الأكاديمية في حصص فردية أو جماعية صغيرة بتوقيتك المحلي.',
            caption: 'صفوف مباشرة · جدولة ذكية حسب منطقتك',
            image: ACADEMY_IMAGES.classroom,
          },
          {
            num: '06',
            title: 'متابعة النمو والشهادة الرسمية',
            desc: 'راقب تطور المهارات الأربع واحصل على شهادة معتمدة تمتلك رمزاً رسمياً للتحقق العام.',
            caption: 'إنجاز موثّق · شهادة قابلة للتحقق',
            image: ACADEMY_IMAGES.adults,
          },
        ]
      : [
          {
            num: '01',
            title: 'Place & Set Goals',
            desc: 'Complete a calm diagnostic assessment to uncover your exact CEFR starting point in minutes.',
            caption: 'Diagnostic Placement · Accurate starting tier',
            image: ACADEMY_IMAGES.heritageArch,
          },
          {
            num: '02',
            title: 'Choose Your Program',
            desc: 'Join the Kids or Adults Modern Standard Arabic track anchored to a transparent, version-locked syllabus.',
            caption: 'Structured Tracks · Kids & Adults',
            image: ACADEMY_IMAGES.kids,
          },
          {
            num: '03',
            title: 'Self-Paced Study',
            desc: 'Read vowelized Arabic passages with crisp English explanations, native audio, and curated flashcards.',
            caption: 'Vowelized Reading · Native cadence',
            image: ACADEMY_IMAGES.atelier,
          },
          {
            num: '04',
            title: 'Practice & Feedback',
            desc: 'Build lasting recall through interactive drills and assignments reviewed personally by your teacher.',
            caption: 'Active Practice · Educator feedback',
            image: ACADEMY_IMAGES.previewReading,
          },
          {
            num: '05',
            title: 'Live Studio Sessions',
            desc: 'Meet your academy-assigned educator 1-to-1 or in small groups automatically adjusted to your timezone.',
            caption: 'Live Classrooms · Timezone-safe booking',
            image: ACADEMY_IMAGES.classroom,
          },
          {
            num: '06',
            title: 'Track & Certify',
            desc: 'Follow growth across reading, listening, speaking, and writing—culminating in a verifiable certificate.',
            caption: 'Verified Mastery · Official public registry',
            image: ACADEMY_IMAGES.adults,
          },
        ];

  const academyPillars =
    lang === 'ar'
      ? [
          {
            num: '٠١',
            title: 'منهج فصحى بإصدار موثق',
            desc: 'لا تتغير خطة الطالب بشكل مفاجئ؛ كل دورة مرتبطة بإصدار منهج واضح ومستويات CEFR.',
          },
          {
            num: '٠٢',
            title: 'معلمون تُعيّنهم الأكاديمية',
            desc: 'نطابق الطالب مع معلم متخصص في فئته العمرية ومستواه بدلاً من تركه يبحث في سوق مفتوح.',
          },
          {
            num: '٠٣',
            title: 'فصل كامل بين الطفل والدفع',
            desc: 'حسابات الأطفال مرتبطة بولي الأمر مع إخفاء الفواتير تماماً عن واجهة الطفل.',
          },
          {
            num: '٠٤',
            title: 'شهادات موثقة قابلة للتحقق',
            desc: 'كل شهادة صادرة تمتلك رمزاً رسمياً يمكن لأي جهة التحقق منه عبر السجل العام.',
          },
        ]
      : [
          {
            num: '01',
            title: 'Version-locked MSA syllabus',
            desc: 'Courses stay anchored to explicit curriculum versions and CEFR levels so progress remains reliable.',
          },
          {
            num: '02',
            title: 'Academy-assigned educators',
            desc: 'Learners are matched with vetted specialists by age, level, and timezone—never an uncurated marketplace.',
          },
          {
            num: '03',
            title: 'Dedicated child-safety isolation',
            desc: 'Child profiles require linked parental consent and hide all checkout and billing controls from the learner.',
          },
          {
            num: '04',
            title: 'Publicly verifiable certificates',
            desc: 'Every issued completion certificate carries an official code searchable directly on the academy registry.',
          },
        ];

  const trackTabs: { id: 'all' | 'kids' | 'adults'; label: string; count: number }[] = [
    {
      id: 'all',
      label: lang === 'ar' ? 'جميع المسارات' : 'All Tracks',
      count: displayPrograms.length,
    },
    {
      id: 'kids',
      label: lang === 'ar' ? 'الأطفال' : 'Kids',
      count: displayPrograms.filter(
        (p) => p.targetAgeGroup === 'kids' || p.targetAgeGroup === 'all'
      ).length,
    },
    {
      id: 'adults',
      label: lang === 'ar' ? 'البالغون' : 'Adults',
      count: displayPrograms.filter(
        (p) => p.targetAgeGroup === 'adults' || p.targetAgeGroup === 'all'
      ).length,
    },
  ];

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certCode.trim()) return;
    setCertLoading(true);
    setCertResult(null);
    try {
      const found = await verifyPublicCertificate(certCode);
      setCertResult(found ?? 'not_found');
    } catch {
      setCertResult('not_found');
    } finally {
      setCertLoading(false);
    }
  };

  const previewModal = (
    <Modal
      open={previewLesson !== null}
      onClose={() => setPreviewLesson(null)}
      title={previewLesson ? (lang === 'ar' ? previewLesson.titleAr : previewLesson.titleEn) : ''}
      subtitle={
        previewLesson
          ? `CEFR ${previewLesson.levelCode} · ${previewLesson.estimatedMinutes ?? 15} min · ${t.freePreview}`
          : undefined
      }
      maxWidth="max-w-xl"
    >
      {previewLesson && (
        <div className="space-y-5">
          <div className="bg-academy-canvas border border-academy-border rounded-[18px] p-5 sm:p-6 space-y-4">
            <p className="font-arabic-display text-2xl sm:text-[28px] leading-[1.9] text-academy-navy">
              {previewLesson.arabicPassage}
            </p>
            {previewLesson.transliteration && (
              <p className="text-xs sm:text-sm text-academy-subtle italic">
                {previewLesson.transliteration}
              </p>
            )}
            {previewLesson.arabicPassage && (
              <ArabicAudioButton
                text={previewLesson.arabicPassage}
                label={lang === 'ar' ? 'استماع للنص' : 'Listen to Arabic'}
              />
            )}
          </div>
          <p className="text-sm text-academy-muted leading-relaxed">
            {previewLesson.englishExplanation}
          </p>
          <div className="pt-3 border-t border-academy-border flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setPreviewLesson(null)}>
              {t.close}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setPreviewLesson(null);
                if (isAuthenticated) onOpenPortal();
                else onSignIn();
              }}
            >
              {isAuthenticated ? t.openPortal : t.signIn}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );

  // Standalone Program Details View
  if (selectedProgram) {
    return (
      <>
        <ProgramDetailsView
          program={selectedProgram}
          courses={displayCourses}
          lessons={displayLessons}
          teachers={displayTeachers}
          isAuthenticated={isAuthenticated}
          onBack={() => {
            setSelectedProgram(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onStartPlacement={() => {
            setSelectedProgram(null);
            onStartPlacement();
          }}
          onOpenPortal={() => {
            setSelectedProgram(null);
            onOpenPortal();
          }}
          onPreviewLesson={(lesson) => setPreviewLesson(lesson)}
        />
        {previewModal}
      </>
    );
  }

  const activeJourney = journeySteps[activeJourneyIdx] ?? journeySteps[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-academy-canvas text-academy-ink overflow-x-clip">
        {/* Clean 3-Zone Single-Row Header with Scroll Progress Rail */}
        <header className="sticky top-0 z-40 bg-academy-canvas/90 backdrop-blur-md border-b border-academy-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <a
              href="#top"
              className="flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:rounded-lg"
            >
              <AcademyLogoMark size={32} />
              <span className="font-display-editorial font-bold text-xl text-academy-navy leading-none">
                {t.brandName}
              </span>
            </a>

            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-6 text-sm font-medium text-academy-subtle"
            >
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="gaa-nav-link hover:text-academy-navy transition-colors whitespace-nowrap shrink-0"
                >
                  {link.label}
                </a>
              ))}
              {onOpenGuide && (
                <button
                  type="button"
                  onClick={onOpenGuide}
                  className="gaa-nav-link text-academy-emerald hover:text-academy-navy transition-colors whitespace-nowrap shrink-0 cursor-pointer font-semibold"
                >
                  {lang === 'ar' ? 'دليل المنصة' : 'Guide'}
                </button>
              )}
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <PWAInstallButton variant="header" className="hidden md:inline-flex" />
              <LanguageToggle className="hidden sm:inline-flex" />
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  {isAdmin && onOpenAdmin ? (
                    <Button size="sm" variant="secondary" onClick={onOpenAdmin} className="px-4 rounded-full">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>{lang === 'ar' ? 'لوحة التحكم' : 'Admin Console'}</span>
                    </Button>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={onOpenPortal} className="px-4 rounded-full">
                      {t.openPortal}
                    </Button>
                  )}
                  {onSignOut && (
                    <button
                      type="button"
                      onClick={onSignOut}
                      aria-label={t.signOut}
                      title={userEmail ? `${t.signOut} (${userEmail})` : t.signOut}
                      className="hidden sm:inline-flex p-2 rounded-full text-academy-muted hover:text-academy-error hover:bg-academy-surface-muted transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <Button
                  size="sm"
                  onClick={triggerSignUp}
                  className="rounded-full bg-academy-navy hover:bg-academy-emerald text-white px-5 transition-colors"
                >
                  <span>{lang === 'ar' ? 'ابدأ الآن' : 'Get Started'}</span>
                </Button>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-full border border-academy-border text-academy-navy hover:bg-academy-surface-muted transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
          <ScrollProgressRail />
        </header>

        {/* Mobile Navigation Drawer */}
        <Drawer
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          title={t.brandName}
        >
          <div className="flex flex-col h-full justify-between gap-6">
            <nav className="flex flex-col divide-y divide-academy-border">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 text-sm font-medium text-academy-navy hover:text-academy-emerald transition-colors"
                >
                  {link.label}
                </a>
              ))}
              {onOpenGuide && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenGuide();
                  }}
                  className="py-3.5 text-start text-sm font-semibold text-academy-emerald hover:text-academy-navy transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? 'الدليل التعريفي المصور (PDF)' : 'Illustrated Platform Guide'}
                </button>
              )}
            </nav>
            <div className="space-y-3 pt-4 border-t border-academy-border">
              <PWAInstallButton variant="drawer" />
              <LanguageToggle className="w-full justify-center" />
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onStartPlacement();
                }}
              >
                {t.startPlacement}
              </Button>
              {isAuthenticated ? (
                <div className="space-y-2.5">
                  {isAdmin && onOpenAdmin ? (
                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAdmin();
                      }}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'لوحة التحكم' : 'Admin Console'}</span>
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenPortal();
                      }}
                    >
                      {t.openPortal}
                    </Button>
                  )}
                  {onSignOut && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onSignOut();
                      }}
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t.signOut}</span>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      triggerSignUp();
                    }}
                  >
                    {lang === 'ar' ? 'إنشاء حساب مجاني' : 'Create Free Account'}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSignIn();
                    }}
                  >
                    {t.signIn}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Drawer>

        {/* Architectural Editorial Hero with Arched Parallax Stage */}
        <section
          id="top"
          ref={heroRef}
          className="relative pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28 bg-academy-canvas overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: DHAD_EASE }}
                className="flex items-center gap-3 text-xs font-semibold text-academy-emerald"
              >
                <span className="w-8 h-px bg-academy-gold" aria-hidden="true" />
                <span>{t.heroKicker}</span>
              </motion.div>

              <div className="overflow-hidden">
                <motion.h1
                  initial={{ y: '22%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.85, delay: 0.08, ease: DHAD_EASE }}
                  className="font-display-editorial text-[clamp(2.55rem,5vw,4.35rem)] font-bold leading-[1.12] text-academy-navy"
                >
                  {t.heroTitle}
                </motion.h1>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.22, ease: DHAD_EASE }}
                className="text-base sm:text-lg text-academy-muted leading-[1.75] max-w-xl"
              >
                {t.heroBody}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.34, ease: DHAD_EASE }}
                className="flex flex-wrap items-center gap-4 pt-1"
              >
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={onStartPlacement}
                    className="group rounded-full px-8 shadow-[0_14px_30px_rgba(19,133,114,0.24)]"
                  >
                    <span>{t.startPlacement}</span>
                    <ArrowRight
                      className={`w-4 h-4 transition-transform duration-200 ${
                        lang === 'ar'
                          ? 'rotate-180 group-hover:-translate-x-1'
                          : 'group-hover:translate-x-1'
                      }`}
                    />
                  </Button>
                </motion.div>

                <a
                  href="#programs"
                  className="group inline-flex items-center gap-2 text-sm font-semibold text-academy-navy hover:text-academy-emerald transition-colors px-2 py-2"
                >
                  <span className="border-b border-academy-navy/30 group-hover:border-academy-emerald pb-0.5 transition-colors">
                    {t.explorePrograms}
                  </span>
                </a>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.48, ease: DHAD_EASE }}
                className="pt-6 border-t border-academy-border flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-academy-subtle"
              >
                {!isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="font-semibold text-academy-navy hover:text-academy-emerald transition-colors cursor-pointer"
                    >
                      {lang === 'ar' ? 'تسجيل الدخول للحساب' : 'Member Sign In'}
                    </button>
                    <span className="text-academy-border-strong" aria-hidden="true">·</span>
                    <span>
                      {lang === 'ar'
                        ? 'بيئة آمنة بإشراف ولي الأمر'
                        : 'Parent-linked kid safety'}
                    </span>
                    <span className="text-academy-border-strong" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">CEFR Pre-A1 – C2</span>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={isAdmin && onOpenAdmin ? onOpenAdmin : onOpenPortal}
                      className="font-semibold text-academy-emerald hover:underline underline-offset-4 cursor-pointer"
                    >
                      {isAdmin && onOpenAdmin
                        ? lang === 'ar'
                          ? 'فتح لوحة التحكم الإدارية'
                          : 'Open Admin Console'
                        : t.openPortal}
                    </button>
                    <span className="text-academy-border-strong" aria-hidden="true">·</span>
                    <span>{lang === 'ar' ? 'مرحباً بعودتك' : 'Welcome back'}</span>
                  </>
                )}
              </motion.div>
            </div>

            {/* Iconic Arched Parallax Visual Stage */}
            <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[520px]">
                {/* Architectural Hairline Offset Arch */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -inset-3 -end-5 top-5 dhad-arch-frame border border-academy-gold/45 pointer-events-none"
                />

                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.95, delay: 0.14, ease: DHAD_EASE }}
                  className="relative dhad-arch-frame overflow-hidden aspect-[4/4.35] bg-[#E3F3EE] shadow-[0_30px_70px_rgba(20,36,58,0.14)]"
                >
                  <motion.img
                    src={ACADEMY_IMAGES.hero}
                    alt="Dhad desert fennec fox mascot waving warmly in a sunlit Arabic storybook world"
                    style={{ y: heroImageY, scale: heroScale }}
                    className="w-full h-full object-cover object-center will-change-transform"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>

                {/* Live Interactive Greeting Companion Card */}
                <motion.div
                  style={{ y: heroFloatY }}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.36, ease: DHAD_EASE }}
                  className="relative sm:absolute -mt-10 sm:mt-0 sm:-bottom-6 sm:-start-10 bg-academy-surface/95 backdrop-blur-md border border-academy-border rounded-[22px] px-5 py-4 shadow-[0_18px_42px_rgba(20,36,58,0.12)] flex items-center justify-between gap-5 max-w-[330px] mx-auto sm:mx-0 will-change-transform"
                >
                  <div className="min-w-0">
                    <div className="font-arabic-display text-xl font-bold text-academy-navy leading-snug">
                      أَهْلًا بِكَ فِي ضَاد
                    </div>
                    <div className="text-[11px] text-academy-subtle mt-0.5 truncate">
                      {lang === 'ar'
                        ? 'اضغط للاستماع إلى التحية العربية'
                        : 'Tap to hear the Arabic greeting'}
                    </div>
                  </div>
                  <ArabicAudioButton text="أهلاً بك! هيا نتعلم العربية مع ضاد" label="" size="md" />
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* Kinetic Midnight-Navy Calligraphy Ribbon */}
        <div className="bg-academy-navy gaa-geo-pattern-dark py-5 sm:py-6 border-y border-white/10">
          <KineticMarquee items={marqueeItems} />
        </div>

        {/* Signature Interactive Phonetics Instrument */}
        <ArabicLetterPlayground />

        {/* Programs Discovery Showcase with Spring layoutId Tabs */}
        <section
          id="programs"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-28 space-y-12"
        >
          <EditorialReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-3 text-xs font-semibold text-academy-emerald">
                <span className="w-7 h-px bg-academy-emerald" aria-hidden="true" />
                <span>{lang === 'ar' ? 'المناهج المعتمدة' : 'Structured Curricula'}</span>
              </div>
              <h2 className="font-display-editorial text-3xl sm:text-4xl font-semibold text-academy-navy leading-tight">
                {t.programsTitle}
              </h2>
              <p className="text-academy-muted leading-relaxed text-base">{t.programsLead}</p>
            </div>

            {/* Segmented Switcher with Sliding Spring Indicator */}
            <div
              role="tablist"
              aria-label="Filter programs by age track"
              className="inline-flex items-center p-1 rounded-full bg-academy-surface-muted border border-academy-border self-start"
            >
              {trackTabs.map((tab) => {
                const active = ageFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setAgeFilter(tab.id)}
                    className={`relative px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                      active ? 'text-white' : 'text-academy-muted hover:text-academy-navy'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="dhad-track-tab-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-academy-navy"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span>{tab.label}</span>
                      <span
                        className={`font-mono tabular-nums text-[11px] ${
                          active ? 'text-academy-gold' : 'text-academy-subtle'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </EditorialReveal>

          {/* Refined Search & Level Controls */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center pb-2 border-b border-academy-border/70">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-academy-subtle absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={programSearch}
                onChange={(e) => setProgramSearch(e.target.value)}
                placeholder={lang === 'ar' ? 'ابحث في البرامج…' : 'Search programs…'}
                aria-label="Search programs"
                className="w-full rounded-full border border-academy-border bg-academy-surface ps-10 pe-4 py-2.5 min-h-[42px] text-sm text-academy-ink placeholder:text-academy-subtle/75 focus:border-academy-emerald focus:outline-none focus:ring-2 focus:ring-academy-emerald/15"
              />
            </div>
            <Select
              aria-label="Filter by CEFR level"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="sm:w-52 bg-academy-surface rounded-full"
            >
              <option value="all">{lang === 'ar' ? 'كل مستويات CEFR' : 'All CEFR Levels'}</option>
              {availableLevels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  CEFR {lvl}
                </option>
              ))}
            </Select>
          </div>

          {filteredPrograms.length === 0 ? (
            <div className="bg-academy-surface border border-academy-border rounded-[24px] p-12 text-center space-y-4">
              <p className="text-sm text-academy-muted">
                {lang === 'ar'
                  ? 'لا توجد برامج مطابقة للبحث الحالي.'
                  : 'No programs match the selected filters.'}
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setAgeFilter('all');
                  setLevelFilter('all');
                  setProgramSearch('');
                }}
              >
                {lang === 'ar' ? 'إعادة ضبط الفلاتر' : 'Reset Filters'}
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8">
              <AnimatePresence mode="popLayout">
                {filteredPrograms.map((program, idx) => {
                  const progCourses = displayCourses.filter((c) => c.programId === program.id);
                  const progLessonCount = displayLessons.filter((l) =>
                    progCourses.some((c) => c.id === l.courseId)
                  ).length;
                  return (
                    <motion.div
                      key={program.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.45, delay: idx * 0.06, ease: DHAD_EASE }}
                    >
                      <ProgramCard
                        program={program}
                        imageUrl={
                          program.targetAgeGroup === 'kids'
                            ? ACADEMY_IMAGES.kids
                            : ACADEMY_IMAGES.adults
                        }
                        courseCount={progCourses.length}
                        lessonCount={progLessonCount}
                        onViewDetails={() => {
                          setSelectedProgram(program);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        onPrimaryAction={isAuthenticated ? onOpenPortal : onStartPlacement}
                        primaryLabel={
                          isAuthenticated ? t.openPortal : lang === 'ar' ? 'ابدأ الآن' : 'Start'
                        }
                      />
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {/* Free Preview Lessons Editorial Row */}
          {previewLessons.length > 0 && (
            <EditorialReveal className="pt-10 space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-academy-border pt-10">
                <h3 className="font-display-editorial text-2xl font-semibold text-academy-navy">
                  {lang === 'ar' ? 'دروس معاينة مجانية' : 'Sample Free Preview Lessons'}
                </h3>
                <span className="text-xs text-academy-subtle">
                  {lang === 'ar'
                    ? 'انقر على أي درس للاستماع للنطق العربي'
                    : 'Select any lesson to inspect the reading passage and audio'}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {previewLessons.map((lesson, idx) => (
                  <motion.button
                    key={lesson.id}
                    type="button"
                    whileHover={{ y: -5 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    onClick={() => setPreviewLesson(lesson)}
                    className="group w-full h-full text-start bg-academy-surface border border-academy-border hover:border-academy-emerald/40 rounded-[22px] overflow-hidden cursor-pointer flex flex-col shadow-[var(--shadow-soft)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-academy-surface-muted">
                      <img
                        src={getPreviewImageForLesson(lesson, idx)}
                        alt={lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-academy-navy/70 via-academy-navy/15 to-transparent" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-13 h-13 rounded-full bg-academy-surface/95 text-academy-navy flex items-center justify-center shadow-[var(--shadow-card)] transition-all duration-300 group-hover:scale-110 group-hover:bg-academy-emerald group-hover:text-white">
                          <Play
                            className={`w-5 h-5 ${lang === 'ar' ? 'rotate-180 -ms-0.5' : 'ms-0.5'}`}
                          />
                        </span>
                      </div>
                      <div className="absolute bottom-3.5 inset-x-4 flex items-center justify-between text-[11px] font-mono tabular-nums text-white">
                        <span>
                          CEFR {lesson.levelCode} · {lesson.estimatedMinutes ?? 15} min
                        </span>
                        <span className="font-sans font-semibold text-academy-gold-soft">
                          {t.freePreview}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex flex-col flex-1 justify-between gap-3">
                      <div className="font-semibold text-academy-navy text-base leading-snug group-hover:text-academy-emerald transition-colors">
                        {lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                      </div>
                      <div className="font-arabic-display text-xl text-academy-navy/85 line-clamp-1 pt-3 border-t border-academy-border">
                        {lesson.arabicPassage}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </EditorialReveal>
          )}
        </section>

        {/* Signature Sticky 6-Chapter Learning Journey (Replaces 3x2 Rainbow AI Grid) */}
        <section id="methodology" className="bg-academy-surface border-y border-academy-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-28">
            <EditorialReveal className="max-w-2xl space-y-3 mb-14">
              <div className="flex items-center gap-3 text-xs font-semibold text-academy-emerald">
                <span className="w-7 h-px bg-academy-emerald" aria-hidden="true" />
                <span>{lang === 'ar' ? 'رحلة الإتقان' : 'The Methodology'}</span>
              </div>
              <h2 className="font-display-editorial text-3xl sm:text-4xl font-semibold text-academy-navy leading-tight">
                {t.howTitle}
              </h2>
              <p className="text-academy-muted leading-relaxed text-base">
                {lang === 'ar'
                  ? 'ست محطات مترابطة تقودك بسلاسة من الحرف الأول إلى الحوار الواثق والشهادة الموثّقة.'
                  : 'Six interconnected chapters guiding learners from their very first Arabic sound to confident fluency and verified certification.'}
              </p>
            </EditorialReveal>

            <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Sticky Arched Visual Chapter Stage */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
                <div className="relative dhad-arch-frame overflow-hidden aspect-[4/4.2] bg-academy-surface-muted shadow-[0_24px_56px_rgba(20,36,58,0.12)]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeJourney.num}
                      src={activeJourney.image}
                      alt={activeJourney.title}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.55, ease: DHAD_EASE }}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-academy-navy/70 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 inset-x-6 flex items-end justify-between gap-4 text-white">
                    <span className="text-xs sm:text-sm font-medium drop-shadow-sm">
                      {activeJourney.caption}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-academy-gold shrink-0">
                      {activeJourney.num} / 06
                    </span>
                  </div>
                </div>
              </div>

              {/* Clean Hairline-Divided Editorial Chapter Index */}
              <div className="lg:col-span-7 divide-y divide-academy-border border-y border-academy-border">
                {journeySteps.map((step, idx) => {
                  const isActive = activeJourneyIdx === idx;
                  return (
                    <button
                      key={step.num}
                      type="button"
                      onMouseEnter={() => setActiveJourneyIdx(idx)}
                      onClick={() => setActiveJourneyIdx(idx)}
                      className="relative w-full text-start py-6 sm:py-7 ps-6 pe-3 flex items-start justify-between gap-6 cursor-pointer group transition-colors"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="dhad-journey-active-bar"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                          className="absolute inset-y-3 start-0 w-[3px] rounded-full bg-academy-emerald"
                        />
                      )}
                      <div className="space-y-2 max-w-xl">
                        <div className="flex items-baseline gap-4">
                          <span
                            className={`font-mono tabular-nums text-xs font-semibold transition-colors ${
                              isActive ? 'text-academy-emerald' : 'text-academy-subtle'
                            }`}
                          >
                            {step.num}
                          </span>
                          <h3
                            className={`font-display-editorial text-xl sm:text-2xl font-semibold transition-colors ${
                              isActive
                                ? 'text-academy-navy'
                                : 'text-academy-navy/65 group-hover:text-academy-navy'
                            }`}
                          >
                            {step.title}
                          </h3>
                        </div>
                        <p
                          className={`text-sm sm:text-base leading-relaxed ps-8 transition-colors ${
                            isActive ? 'text-academy-muted' : 'text-academy-subtle/80'
                          }`}
                        >
                          {step.desc}
                        </p>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 mt-2 transition-all duration-300 ${
                          isActive
                            ? 'text-academy-emerald opacity-100'
                            : 'text-academy-border-strong opacity-40 group-hover:opacity-100'
                        } ${lang === 'ar' ? 'rotate-180' : ''}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Full-Bleed Parallax Atelier Band */}
        <section className="relative h-[540px] sm:h-[600px] w-full overflow-hidden bg-academy-navy">
          <ParallaxFrame
            src={ACADEMY_IMAGES.atelier}
            alt="Sunlit modern Arabic calligraphy atelier with bamboo reed pen, inkwell, linen notebook, and warm stone arch"
            strength={56}
            className="absolute inset-0 w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-academy-navy/88 via-academy-navy/48 to-academy-navy/25" />

          <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-14 sm:pb-20">
            <EditorialReveal className="max-w-2xl space-y-5 text-white">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-academy-gold">
                <Calendar className="w-4 h-4 shrink-0" />
                <span>
                  {lang === 'ar'
                    ? 'حصص مباشرة بتوقيتك المحلي'
                    : 'Live studio sessions in your timezone'}
                </span>
              </div>
              <h2 className="font-display-editorial text-3xl sm:text-5xl font-bold leading-[1.15]">
                {t.classroomTitle}
              </h2>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                {t.classroomDesc}
              </p>
              <p className="text-xs text-white/65 pt-2 border-t border-white/15 max-w-lg">
                {t.classroomSandboxNote}
              </p>
            </EditorialReveal>
          </div>
        </section>

        {/* Educators Editorial Gallery + Hairline Architectural Pillars */}
        <section
          id="teachers"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-28 space-y-20"
        >
          <div className="space-y-12">
            <EditorialReveal className="max-w-2xl space-y-3">
              <div className="flex items-center gap-3 text-xs font-semibold text-academy-emerald">
                <span className="w-7 h-px bg-academy-emerald" aria-hidden="true" />
                <span>{lang === 'ar' ? 'نخبة المعلمين' : 'Dedicated Faculty'}</span>
              </div>
              <h2 className="font-display-editorial text-3xl sm:text-4xl font-semibold text-academy-navy leading-tight">
                {t.teachersTitle}
              </h2>
              <p className="text-academy-muted leading-relaxed text-base">{t.teachersLead}</p>
            </EditorialReveal>

            <div className="grid md:grid-cols-3 gap-7">
              {displayTeachers.map((teacher, idx) => (
                <EditorialReveal key={teacher.id} delay={idx * 0.08}>
                  <TeacherCard teacher={teacher} />
                </EditorialReveal>
              ))}
            </div>
          </div>

          {/* Hairline-Divided 4-Column Trust Pillars (Zero Box Clutter) */}
          <EditorialReveal className="pt-14 border-t border-academy-border space-y-8">
            <h3 className="font-display-editorial text-2xl sm:text-3xl font-semibold text-academy-navy">
              {lang === 'ar'
                ? 'ركائز الثقة والجودة في الأكاديمية'
                : 'Built on academic integrity & safety'}
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-academy-border border-y border-academy-border">
              {academyPillars.map((pillar, idx) => (
                <div
                  key={idx}
                  className="py-7 sm:py-8 lg:px-6 first:lg:ps-0 last:lg:pe-0 space-y-3"
                >
                  <span className="font-mono tabular-nums text-xs font-semibold text-academy-gold">
                    {pillar.num}
                  </span>
                  <h4 className="text-base font-semibold text-academy-navy leading-snug">
                    {pillar.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-academy-muted leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              ))}
            </div>
          </EditorialReveal>
        </section>

        {/* Family & Learner Editorial Voices */}
        {activeTestimonial && (
          <section className="bg-academy-canvas border-t border-academy-border">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-28 space-y-14">
              <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-2xl space-y-3">
                  <div className="flex items-center gap-3 text-xs font-semibold text-academy-emerald">
                    <span className="w-7 h-px bg-academy-emerald" aria-hidden="true" />
                    <span>
                      {lang === 'ar' ? 'أصوات الأسر والمتعلمين' : 'Voices from Our Community'}
                    </span>
                  </div>
                  <h2 className="font-display-editorial text-3xl sm:text-4xl font-semibold text-academy-navy leading-tight">
                    {lang === 'ar'
                      ? 'تجارب حقيقية في إتقان العربية الفصحى'
                      : 'Real progress trusted by families worldwide'}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-academy-subtle max-w-sm">
                  {lang === 'ar'
                    ? 'آراء مختارة لأولياء أمور ومتعلمين يتابعون مسارات الأطفال والبالغين.'
                    : 'Stories shared by parents and adult students progressing across CEFR milestones.'}
                </p>
              </EditorialReveal>

              <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                {/* Active Quote Stage */}
                <div className="lg:col-span-7 bg-academy-surface border border-academy-border rounded-[28px] p-8 sm:p-11 shadow-[0_14px_40px_rgba(20,36,58,0.05)] min-h-[290px] flex flex-col justify-between gap-8">
                  <div className="flex items-center justify-between gap-4">
                    <Quote className="w-8 h-8 text-academy-emerald/45 shrink-0" />
                    <div
                      className="flex items-center gap-1 text-academy-gold"
                      aria-label={`${activeTestimonial.rating} out of 5 stars`}
                    >
                      {Array.from({ length: Math.max(1, Math.min(5, activeTestimonial.rating)) }).map(
                        (_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        )
                      )}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTestimonial.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.35, ease: DHAD_EASE }}
                      className="space-y-6"
                    >
                      <blockquote className="font-display-editorial text-xl sm:text-2xl lg:text-[1.65rem] font-medium text-academy-navy leading-[1.6]">
                        “{lang === 'ar' ? activeTestimonial.quoteAr : activeTestimonial.quoteEn}”
                      </blockquote>

                      <div className="pt-5 border-t border-academy-border flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="font-semibold text-base text-academy-navy">
                            {activeTestimonial.authorName}
                          </div>
                          <div className="text-xs text-academy-subtle mt-0.5">
                            {lang === 'ar' ? activeTestimonial.roleAr : activeTestimonial.roleEn}
                          </div>
                        </div>
                        {activeTestimonial.location && (
                          <span className="font-mono text-[11px] text-academy-muted">
                            {activeTestimonial.location}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Hairline Editorial Author Index */}
                <div className="lg:col-span-5 divide-y divide-academy-border border-y border-academy-border">
                  {displayTestimonials.map((item, idx) => {
                    const isActive = idx === activeTestimonialIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTestimonialIdx(idx)}
                        className="relative w-full text-start py-5 ps-5 pe-3 flex items-center justify-between gap-4 cursor-pointer group transition-colors"
                      >
                        {isActive && (
                          <motion.span
                            layoutId="dhad-testimonial-indicator"
                            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                            className="absolute inset-y-2.5 start-0 w-[3px] rounded-full bg-academy-emerald"
                          />
                        )}
                        <div className="min-w-0 space-y-1">
                          <div
                            className={`font-display-editorial text-base sm:text-lg font-semibold transition-colors ${
                              isActive
                                ? 'text-academy-navy'
                                : 'text-academy-navy/65 group-hover:text-academy-navy'
                            }`}
                          >
                            {item.authorName}
                          </div>
                          <div className="text-xs text-academy-subtle truncate">
                            {lang === 'ar' ? item.roleAr : item.roleEn}
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-opacity ${
                            isActive
                              ? 'text-academy-emerald opacity-100'
                              : 'text-academy-border-strong opacity-35 group-hover:opacity-90'
                          } ${lang === 'ar' ? 'rotate-180' : ''}`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Pricing Stage */}
        <section id="pricing" className="bg-academy-surface border-y border-academy-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-28 space-y-14">
            <EditorialReveal className="max-w-2xl space-y-3">
              <div className="flex items-center gap-3 text-xs font-semibold text-academy-emerald">
                <span className="w-7 h-px bg-academy-emerald" aria-hidden="true" />
                <span>{lang === 'ar' ? 'خطط الاشتراك' : 'Membership Plans'}</span>
              </div>
              <h2 className="font-display-editorial text-3xl sm:text-4xl font-semibold text-academy-navy leading-tight">
                {t.pricingTitle}
              </h2>
              <p className="text-academy-muted leading-relaxed text-base">{t.pricingLead}</p>
            </EditorialReveal>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {displayPlans.map((plan, idx) => {
                const highlight = plan.code === 'PRIVATE_LIVE';
                return (
                  <EditorialReveal key={plan.id} delay={idx * 0.06} className="flex">
                    <motion.div
                      whileHover={{ y: -5 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                      className={`w-full rounded-[24px] p-7 flex flex-col gap-6 border transition-colors ${
                        highlight
                          ? 'bg-academy-navy text-white border-academy-navy shadow-[0_24px_48px_rgba(20,36,58,0.18)]'
                          : 'bg-academy-canvas border-academy-border hover:border-academy-navy/30'
                      }`}
                    >
                      <div className="space-y-2">
                        {highlight && (
                          <div className="text-[11px] font-semibold text-academy-gold tracking-wide">
                            {lang === 'ar' ? 'الخيار الأكثر اكتمالاً' : 'Most structured live pace'}
                          </div>
                        )}
                        <h3 className="font-display-editorial font-semibold text-xl">
                          {lang === 'ar' ? plan.nameAr : plan.nameEn}
                        </h3>
                        <p
                          className={`text-xs leading-relaxed ${
                            highlight ? 'text-white/75' : 'text-academy-subtle'
                          }`}
                        >
                          {lang === 'ar' ? plan.targetAudienceAr : plan.targetAudienceEn}
                        </p>
                      </div>

                      <div>
                        <span className="text-4xl font-semibold font-mono tabular-nums tracking-tight">
                          ${plan.priceUsd}
                        </span>
                        <span
                          className={`text-xs ms-1.5 ${
                            highlight ? 'text-white/70' : 'text-academy-subtle'
                          }`}
                        >
                          {plan.billingType === 'one_time'
                            ? lang === 'ar'
                              ? 'دفعة واحدة'
                              : 'one-time'
                            : lang === 'ar'
                            ? '/ شهرياً'
                            : '/ month'}
                        </span>
                      </div>

                      <ul
                        className={`text-xs space-y-3 flex-1 border-t pt-5 ${
                          highlight
                            ? 'text-white/85 border-white/15'
                            : 'text-academy-muted border-academy-border'
                        }`}
                      >
                        <li className="font-mono tabular-nums">
                          {plan.liveCreditsMonthly ?? 0}{' '}
                          {lang === 'ar' ? 'حصص مباشرة شهرياً' : 'live classes / month'}
                        </li>
                        <li>
                          {plan.includesTeacherReview
                            ? lang === 'ar'
                              ? 'تصحيح واجبات من المعلم'
                              : 'Teacher assignment feedback'
                            : lang === 'ar'
                            ? 'تصحيح تلقائي للأنشطة'
                            : 'Automated activity grading'}
                        </li>
                        <li>
                          {lang === 'ar'
                            ? 'منهج فصحى بإصدار موثق'
                            : 'Version-locked MSA syllabus'}
                        </li>
                      </ul>

                      <Button
                        variant={highlight ? 'secondary' : 'outline'}
                        size="sm"
                        onClick={() => onSelectPlan(plan)}
                        className="w-full rounded-full"
                      >
                        {lang === 'ar' ? 'اختر الخطة' : 'Select Plan'}
                      </Button>
                    </motion.div>
                  </EditorialReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Certificate Verification + Smooth AnimatePresence FAQ */}
        <section
          id="verify"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-28 grid lg:grid-cols-12 gap-14 lg:gap-16"
        >
          <EditorialReveal className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-2.5 text-academy-gold">
              <Award className="w-5 h-5 shrink-0" />
              <span className="text-xs font-semibold">
                {lang === 'ar' ? 'سجل التحقق الرسمي' : 'Official Registry'}
              </span>
            </div>
            <h2 className="font-display-editorial text-3xl font-semibold text-academy-navy">
              {t.verifyTitle}
            </h2>
            <p className="text-sm text-academy-muted leading-relaxed">{t.verifyLead}</p>

            <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <div className="flex-1 min-w-0">
                <Input
                  type="text"
                  value={certCode}
                  onChange={(e) => setCertCode(e.target.value)}
                  placeholder="GAA-2026-A1-001"
                  aria-label="Certificate verification code"
                  className="font-mono uppercase bg-academy-surface rounded-full"
                />
              </div>
              <Button type="submit" disabled={certLoading} className="rounded-full px-6">
                {certLoading ? t.loading : t.verifyButton}
              </Button>
            </form>

            {certResult === 'not_found' && (
              <Alert tone="error">
                {lang === 'ar'
                  ? 'لم يُعثر على شهادة مطابقة لهذا الرمز.'
                  : 'No official certificate record matches that verification code.'}
              </Alert>
            )}

            {certResult && certResult !== 'not_found' && (
              <Alert
                tone={certResult.status === 'valid' ? 'success' : 'warning'}
                title={
                  certResult.status === 'valid'
                    ? lang === 'ar'
                      ? 'شهادة صالحة ومعتمدة'
                      : 'Verified Valid Certificate'
                    : lang === 'ar'
                    ? 'شهادة ملغاة'
                    : 'Revoked Certificate'
                }
              >
                <div className="space-y-1">
                  <div className="font-semibold text-academy-navy">
                    {certResult.studentFirstName} —{' '}
                    {lang === 'ar'
                      ? certResult.programTitleAr || certResult.programTitleEn
                      : certResult.programTitleEn}
                  </div>
                  <div className="text-xs text-academy-subtle font-mono tabular-nums">
                    {certResult.verificationCode} · CEFR {certResult.levelCode} ·{' '}
                    {certResult.issuedAtIso.slice(0, 10)}
                  </div>
                </div>
              </Alert>
            )}
          </EditorialReveal>

          <EditorialReveal delay={0.1} className="lg:col-span-7 space-y-6">
            <h2 className="font-display-editorial text-3xl font-semibold text-academy-navy">
              {t.faqTitle}
            </h2>
            <div className="divide-y divide-academy-border border-y border-academy-border">
              {ACADEMY_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="py-5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-start cursor-pointer py-0.5 group"
                    >
                      <span className="font-semibold text-sm sm:text-base text-academy-navy group-hover:text-academy-emerald transition-colors leading-snug">
                        {lang === 'ar' ? faq.qAr : faq.qEn}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-academy-subtle shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-academy-emerald' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: DHAD_EASE }}
                          className="overflow-hidden"
                        >
                          <p className="pt-3 text-sm text-academy-muted leading-relaxed pe-6">
                            {lang === 'ar' ? faq.aAr : faq.aEn}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </EditorialReveal>
        </section>

        {/* Dramatic Architectural Closing Invitation */}
        <section className="px-4 sm:px-6 lg:px-8 pb-24">
          <EditorialReveal>
            <div className="relative max-w-7xl mx-auto rounded-[32px] overflow-hidden shadow-[0_24px_60px_rgba(20,36,58,0.16)] bg-gradient-to-br from-[#14243A] via-[#123D49] to-[#138572] text-white gaa-geo-pattern-dark">
              <div className="relative px-8 py-14 sm:px-14 sm:py-16 lg:px-16 lg:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
                <div className="flex flex-col sm:flex-row sm:items-center gap-7 max-w-2xl">
                  <DhadMascot
                    size="xl"
                    variant="celebrate"
                    framed
                    floating
                    className="mx-auto sm:mx-0"
                  />
                  <div className="space-y-3 text-center sm:text-start">
                    <h2 className="font-display-editorial text-3xl sm:text-4xl font-bold leading-snug">
                      {lang === 'ar'
                        ? 'هل أنتم مستعدون لمغامرة ممتعة في لغة الضاد؟'
                        : 'Begin your effortless Arabic journey with Dhad.'}
                    </h2>
                    <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                      {lang === 'ar'
                        ? 'جرّب اختبار تحديد المستوى القصير لتكتشف نقطة البداية الأنسب لك أو لطفلك.'
                        : 'Take our friendly diagnostic placement test to discover the ideal starting level for you or your child.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3.5 shrink-0">
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      size="lg"
                      onClick={onStartPlacement}
                      className="group bg-[#E5A024] hover:bg-[#D5911B] text-academy-navy font-bold rounded-full px-8 shadow-[0_12px_28px_rgba(229,160,36,0.3)]"
                    >
                      <span>{t.startPlacement}</span>
                      <ArrowRight
                        className={`w-4 h-4 transition-transform duration-200 ${
                          lang === 'ar'
                            ? 'rotate-180 group-hover:-translate-x-1'
                            : 'group-hover:translate-x-1'
                        }`}
                      />
                    </Button>
                  </motion.div>

                  {!isAuthenticated ? (
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={triggerSignUp}
                      className="bg-transparent text-white border-white/35 hover:bg-white/10 hover:text-white hover:border-white/60 rounded-full px-7"
                    >
                      {lang === 'ar' ? 'إنشاء حساب مجاني' : 'Create Account'}
                    </Button>
                  ) : isAdmin && onOpenAdmin ? (
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={onOpenAdmin}
                      className="bg-transparent text-white border-white/35 hover:bg-white/10 hover:text-white hover:border-white/60 rounded-full px-7"
                    >
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>{lang === 'ar' ? 'لوحة التحكم' : 'Admin Console'}</span>
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      variant="outline"
                      onClick={onOpenPortal}
                      className="bg-transparent text-white border-white/35 hover:bg-white/10 hover:text-white hover:border-white/60 rounded-full px-7"
                    >
                      {t.openPortal}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </EditorialReveal>
        </section>

        {/* Quiet Multi-Column Academic Footer */}
        <footer className="bg-academy-surface border-t border-academy-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
            <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-3.5">
                <div className="flex items-center gap-2.5 text-academy-navy">
                  <AcademyLogoMark size={30} />
                  <span className="font-display-editorial text-xl font-bold">{t.brandName}</span>
                </div>
                <p className="text-xs sm:text-sm text-academy-muted leading-relaxed max-w-sm">
                  {lang === 'ar'
                    ? 'منصة تعليمية متكاملة لتعلّم اللغة العربية الفصحى الحديثة بكل سهولة للأطفال والبالغين وفق مستويات CEFR.'
                    : 'An integrated online academy making Modern Standard Arabic effortless for children and adults worldwide along CEFR-aligned pathways.'}
                </p>
                <a
                  href="mailto:abumahdi.harazi@gmail.com"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-academy-navy hover:text-academy-emerald transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0 text-academy-emerald" />
                  <span dir="ltr">abumahdi.harazi@gmail.com</span>
                </a>
                <p className="text-xs text-academy-subtle">{t.sandboxNotice}</p>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <div className="text-xs font-semibold text-academy-navy">
                  {lang === 'ar' ? 'الأكاديمية' : 'Academy'}
                </div>
                <ul className="space-y-2.5 text-xs text-academy-subtle">
                  {navLinks.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="hover:text-academy-navy transition-colors">
                        {link.label}
                      </a>
                    </li>
                  ))}
                  {onOpenGuide && (
                    <li>
                      <button
                        type="button"
                        onClick={onOpenGuide}
                        className="font-semibold text-academy-emerald hover:text-academy-navy transition-colors cursor-pointer"
                      >
                        {lang === 'ar' ? 'الدليل التعريفي المصور' : 'Illustrated Platform Guide'}
                      </button>
                    </li>
                  )}
                </ul>
              </div>

              <div className="lg:col-span-3 space-y-3">
                <div className="text-xs font-semibold text-academy-navy">
                  {lang === 'ar' ? 'السياسات والأمان' : 'Policies & Safety'}
                </div>
                <ul className="space-y-2.5 text-xs text-academy-subtle">
                  <li>
                    <button
                      type="button"
                      onClick={() => setPolicyModal('privacy')}
                      className="hover:text-academy-navy transition-colors cursor-pointer"
                    >
                      {t.footerPrivacy}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setPolicyModal('safety')}
                      className="hover:text-academy-navy transition-colors cursor-pointer"
                    >
                      {t.footerChildSafety}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setPolicyModal('terms')}
                      className="hover:text-academy-navy transition-colors cursor-pointer"
                    >
                      {t.footerTerms}
                    </button>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <div className="text-xs font-semibold text-academy-navy">
                  {lang === 'ar' ? 'اللغة' : 'Language'}
                </div>
                <div className="flex flex-col items-start gap-2.5">
                  <LanguageToggle />
                  <PWAInstallButton variant="footer" />
                  <div className="flex items-center gap-1.5 text-xs text-academy-subtle">
                    <Globe2 className="w-3.5 h-3.5 shrink-0" />
                    <span>English / العربية</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-academy-border flex flex-wrap items-center justify-between gap-3 text-xs text-academy-subtle">
              <span>{t.footerRights}</span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="inline-flex items-center gap-1.5 font-medium text-academy-navy hover:text-academy-emerald transition-colors cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'العودة للأعلى' : 'Back to top'}</span>
                </button>
                <span className="font-mono tabular-nums">© {new Date().getFullYear()}</span>
              </div>
            </div>
          </div>
        </footer>

        {/* Policy Modal */}
        <Modal
          open={policyModal !== null}
          onClose={() => setPolicyModal(null)}
          title={
            policyModal === 'privacy'
              ? t.footerPrivacy
              : policyModal === 'safety'
              ? t.footerChildSafety
              : t.footerTerms
          }
        >
          <div className="space-y-3 text-sm text-academy-muted leading-relaxed">
            {policyModal === 'privacy' && (
              <p>
                Account email addresses and learning profiles are strictly isolated in database
                security rules so only the account owner or an authorized administrator can view them.
                Public directories expose zero personal emails or phone numbers.
              </p>
            )}
            {policyModal === 'safety' && (
              <p>
                Child learner profiles require a linked parent account with explicit consent status.
                Financial checkout, order history, and account role controls are completely hidden
                inside the child learning workspace.
              </p>
            )}
            {policyModal === 'terms' && (
              <p>
                Course access is issued through explicit Entitlements tied to a verified order. While
                running in Sandbox Mode, purchases confirm immediately without processing real credit
                cards or live external transactions.
              </p>
            )}
          </div>
        </Modal>

        {previewModal}

        {/* Smart Mobile Floating CTA Dock */}
        <AnimatePresence>
          {showMobileDock && !mobileMenuOpen && !previewLesson && !policyModal && (
            <motion.div
              initial={{ y: 84, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 84, opacity: 0 }}
              transition={{ duration: 0.28, ease: DHAD_EASE }}
              className="fixed bottom-3 inset-x-3 z-40 lg:hidden pb-[env(safe-area-inset-bottom)] pointer-events-none"
            >
              <div className="pointer-events-auto max-w-md mx-auto rounded-[20px] bg-academy-navy/95 backdrop-blur-md border border-white/15 shadow-[0_18px_40px_rgba(20,36,58,0.3)] p-2.5 flex items-center justify-between gap-2 text-white">
                <button
                  type="button"
                  onClick={onStartPlacement}
                  className="flex-1 min-h-[42px] rounded-[14px] px-3 text-xs font-semibold text-white/90 hover:bg-white/10 transition-colors cursor-pointer truncate"
                >
                  {t.startPlacement}
                </button>
                <button
                  type="button"
                  onClick={
                    isAuthenticated
                      ? isAdmin && onOpenAdmin
                        ? onOpenAdmin
                        : onOpenPortal
                      : triggerSignUp
                  }
                  className="shrink-0 min-h-[42px] rounded-[14px] bg-academy-emerald hover:bg-academy-emerald-deep text-white px-4 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>
                    {isAuthenticated
                      ? isAdmin && onOpenAdmin
                        ? lang === 'ar'
                          ? 'الإدارة'
                          : 'Admin'
                        : t.openPortal
                      : lang === 'ar'
                      ? 'ابدأ مجاناً'
                      : 'Start Free'}
                  </span>
                  <ArrowRight className={`w-3.5 h-3.5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Floating Back-to-Top Button */}
        <AnimatePresence>
          {showScrollTop && !mobileMenuOpen && !previewLesson && !policyModal && (
            <motion.button
              type="button"
              onClick={scrollToTop}
              initial={{ opacity: 0, scale: 0.85, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 12 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.22, ease: DHAD_EASE }}
              aria-label={lang === 'ar' ? 'العودة إلى أعلى الصفحة' : 'Back to top'}
              title={lang === 'ar' ? 'العودة للأعلى' : 'Back to top'}
              className={`fixed end-4 lg:end-7 z-40 w-11 h-11 rounded-full bg-academy-surface/95 backdrop-blur-md border border-academy-border text-academy-navy hover:bg-academy-navy hover:text-white hover:border-academy-navy shadow-[0_12px_28px_rgba(20,36,58,0.16)] flex items-center justify-center transition-[bottom,background-color,color,border-color] duration-200 cursor-pointer ${
                showMobileDock ? 'bottom-20 lg:bottom-7' : 'bottom-6 lg:bottom-7'
              }`}
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
