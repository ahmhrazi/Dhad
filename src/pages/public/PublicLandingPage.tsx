import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Calendar,
  ChevronDown,
  Compass,
  Globe2,
  Headphones,
  Layers,
  Mail,
  Menu,
  PenLine,
  Play,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  Video,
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
} from '@/src/data/seedCatalog';
import { verifyPublicCertificate } from '@/src/services/academyService';
import type {
  Course,
  Lesson,
  Plan,
  Program,
  PublicCertificate,
  PublicTeacher,
} from '@/src/types/academy';
import {
  AcademyLogoMark,
  ArabicAudioButton,
  Button,
  LanguageToggle,
  Modal,
} from '@/src/components/ui/AcademyUI';
import { Alert, Drawer, Input, Select, Tabs } from '@/src/components/ui/FormPrimitives';
import { ProgramCard, TeacherCard } from '@/src/components/ui/CatalogCards';
import { InteractiveIconTile, Reveal } from '@/src/components/ui/MotionPrimitives';
import { ProgramDetailsView } from '@/src/components/public/ProgramDetailsView';
import { DhadMascot } from '@/src/components/ui/DhadMascot';
import { ArabicLetterPlayground } from '@/src/components/public/ArabicLetterPlayground';

interface PublicLandingPageProps {
  programs: Program[];
  courses: Course[];
  lessons: Lesson[];
  teachers: PublicTeacher[];
  plans: Plan[];
  isAuthenticated: boolean;
  isAdmin?: boolean;
  onSignIn: () => void;
  onOpenPortal: () => void;
  onOpenAdmin?: () => void;
  onStartPlacement: () => void;
  onSelectPlan: (plan: Plan) => void;
}

export function PublicLandingPage({
  programs,
  courses,
  lessons,
  teachers,
  plans,
  isAuthenticated,
  isAdmin = false,
  onSignIn,
  onOpenPortal,
  onOpenAdmin,
  onStartPlacement,
  onSelectPlan,
}: PublicLandingPageProps) {
  const { lang, t } = useI18n();
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [ageFilter, setAgeFilter] = useState<'all' | 'kids' | 'adults'>('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [programSearch, setProgramSearch] = useState('');

  const [certCode, setCertCode] = useState('');
  const [certLoading, setCertLoading] = useState(false);
  const [certResult, setCertResult] = useState<PublicCertificate | null | 'not_found'>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [policyModal, setPolicyModal] = useState<'privacy' | 'safety' | 'terms' | null>(null);
  const [previewLesson, setPreviewLesson] = useState<Lesson | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const journeySteps =
    lang === 'ar'
      ? [
          {
            num: '01',
            icon: <Compass className="w-5 h-5" />,
            title: 'تحديد المستوى والهدف',
            desc: 'أجرِ اختباراً تشخيصياً قصيراً لتحديد مستواك الابتدائي وفق الإطار الأوروبي.',
          },
          {
            num: '02',
            icon: <BookOpen className="w-5 h-5" />,
            title: 'اختيار البرنامج المناسب',
            desc: 'التحق بمسار الأطفال أو البالغين الموثّق بإصدار ثابت للمنهج والأهداف.',
          },
          {
            num: '03',
            icon: <Headphones className="w-5 h-5" />,
            title: 'التعلم الذاتي المريح',
            desc: 'ادرس نصوصاً مشكولة مع شرح إنجليزي واضح ونطق صوتي ومفردات منظمة.',
          },
          {
            num: '04',
            icon: <PenLine className="w-5 h-5" />,
            title: 'التدريب والتغذية الراجعة',
            desc: 'طبّق الفهم عبر أنشطة تفاعلية وواجبات يراجعها المعلم بتصحيح مباشر.',
          },
          {
            num: '05',
            icon: <Video className="w-5 h-5" />,
            title: 'الحصص المباشرة',
            desc: 'التقِ بمعلمك المعيّن من الأكاديمية في حصص فردية أو جماعية بتوقيتك المحلي.',
          },
          {
            num: '06',
            icon: <Award className="w-5 h-5" />,
            title: 'متابعة التقدم والشهادة',
            desc: 'راقب نمو مهاراتك الأربع واحصل على شهادة رسمية قابلة للتحقق العام.',
          },
        ]
      : [
          {
            num: '01',
            icon: <Compass className="w-5 h-5" />,
            title: 'Place & Set Goals',
            desc: 'Complete a short diagnostic assessment to find your accurate CEFR starting point.',
          },
          {
            num: '02',
            icon: <BookOpen className="w-5 h-5" />,
            title: 'Choose Your Program',
            desc: 'Join the Kids or Adults Modern Standard Arabic track with a clear syllabus.',
          },
          {
            num: '03',
            icon: <Headphones className="w-5 h-5" />,
            title: 'Self-Paced Study',
            desc: 'Read vowelized Arabic passages with English explanations, audio, and flashcards.',
          },
          {
            num: '04',
            icon: <PenLine className="w-5 h-5" />,
            title: 'Practice & Feedback',
            desc: 'Build retention through interactive drills and teacher-reviewed homework.',
          },
          {
            num: '05',
            icon: <Video className="w-5 h-5" />,
            title: 'Live Sessions',
            desc: 'Meet your academy-assigned educator 1-to-1 or in small groups in your timezone.',
          },
          {
            num: '06',
            icon: <Award className="w-5 h-5" />,
            title: 'Track & Certify',
            desc: 'Follow skill growth across all four competencies and earn a verifiable certificate.',
          },
        ];

  const academyPillars =
    lang === 'ar'
      ? [
          {
            icon: <Layers className="w-5 h-5" />,
            tone: 'emerald' as const,
            title: 'منهج فصحى بإصدار موثق',
            desc: 'لا تتغير خطة الطالب بشكل مفاجئ؛ كل دورة مرتبطة بإصدار منهج واضح ومستويات CEFR.',
          },
          {
            icon: <UserCheck className="w-5 h-5" />,
            tone: 'navy' as const,
            title: 'معلمون معتمدون تُعيّنهم الأكاديمية',
            desc: 'نطابق الطالب مع معلم متخصص في فئته العمرية ومستواه بدلاً من تركه يبحث في سوق مفتوح.',
          },
          {
            icon: <ShieldCheck className="w-5 h-5" />,
            tone: 'gold' as const,
            title: 'فصل كامل بين الطالب والدفع',
            desc: 'حسابات الأطفال مرتبطة بولي الأمر مع إخفاء الفواتير تماماً عن واجهة الطفل.',
          },
          {
            icon: <BadgeCheck className="w-5 h-5" />,
            tone: 'emerald' as const,
            title: 'شهادات موثقة قابلة للتحقق',
            desc: 'كل شهادة صادرة تمتلك رمزاً رسمياً يمكن لأي جهة التحقق منه عبر السجل العام.',
          },
        ]
      : [
          {
            icon: <Layers className="w-5 h-5" />,
            tone: 'emerald' as const,
            title: 'Version-locked MSA syllabus',
            desc: 'Courses stay anchored to explicit curriculum versions and CEFR levels so progress remains reliable.',
          },
          {
            icon: <UserCheck className="w-5 h-5" />,
            tone: 'navy' as const,
            title: 'Academy-assigned educators',
            desc: 'Learners are matched with vetted specialists by age, level, and timezone—never left navigating an uncurated marketplace.',
          },
          {
            icon: <ShieldCheck className="w-5 h-5" />,
            tone: 'gold' as const,
            title: 'Dedicated child-safety isolation',
            desc: 'Child profiles require linked parental consent and hide all checkout and billing controls from the learner workspace.',
          },
          {
            icon: <BadgeCheck className="w-5 h-5" />,
            tone: 'emerald' as const,
            title: 'Publicly verifiable certificates',
            desc: 'Every issued completion certificate carries an official code searchable directly on the academy registry.',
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
          <div className="bg-academy-canvas border border-academy-border rounded-[16px] p-5 sm:p-6 space-y-4">
            <p className="font-arabic-content text-2xl sm:text-[26px] leading-[2] text-academy-navy">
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

  // Standalone Program Details View (Coursera-style academic overview)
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

  return (
    <div className="min-h-screen bg-academy-canvas text-academy-ink overflow-x-clip">
      {/* Top Bar: Clean 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-academy-surface/95 backdrop-blur-md border-b border-academy-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:rounded-lg"
          >
            <AcademyLogoMark size={32} />
            <div className="flex flex-col leading-none">
              <span className="font-bold text-[17px] text-academy-navy tracking-tight whitespace-nowrap">
                {t.brandName}
              </span>
              <span className="text-[10px] font-medium text-academy-subtle whitespace-nowrap mt-0.5">
                {lang === 'ar' ? 'العربية بكل سهولة' : 'Arabic Made Effortless'}
              </span>
            </div>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-academy-subtle"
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
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-2">
              {isAuthenticated ? (
                isAdmin && onOpenAdmin ? (
                  <Button size="sm" variant="secondary" onClick={onOpenAdmin}>
                    <ShieldCheck className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'لوحة التحكم' : 'Admin Console'}</span>
                  </Button>
                ) : (
                  <Button size="sm" onClick={onOpenPortal}>
                    {t.openPortal}
                  </Button>
                )
              ) : (
                <Button size="sm" onClick={onSignIn}>
                  {t.signIn}
                </Button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-[10px] border border-academy-border text-academy-navy hover:bg-academy-surface-muted transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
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
          </nav>
          <div className="space-y-3 pt-4 border-t border-academy-border">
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
              isAdmin && onOpenAdmin ? (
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
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPortal();
                  }}
                >
                  {t.openPortal}
                </Button>
              )
            ) : (
              <Button
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignIn();
                }}
              >
                {t.signIn}
              </Button>
            )}
          </div>
        </div>
      </Drawer>

      {/* Joyful Kids-First Split Hero with Official Desert Fennec Fox World */}
      <section
        id="top"
        className="relative bg-gradient-to-br from-[#FFF9EB] via-[#FFFCF5] to-[#E4F6F1] gaa-kids-dots border-b border-academy-border overflow-hidden"
      >
        {/* Subtle floating playful Arabic letter accents in background */}
        <span
          aria-hidden="true"
          className="hidden lg:block absolute top-10 start-[46%] font-arabic-content text-6xl font-bold text-academy-emerald/10 rotate-12 pointer-events-none select-none"
        >
          ض
        </span>
        <span
          aria-hidden="true"
          className="hidden lg:block absolute bottom-10 start-[38%] font-arabic-content text-5xl font-bold text-academy-gold/20 -rotate-12 pointer-events-none select-none"
        >
          أ
        </span>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="gaa-hero-enter flex flex-wrap items-center justify-between gap-3">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-academy-emerald bg-[#E4F6F1] border border-[#BEE5DA] rounded-full px-3.5 py-1.5">
                {t.heroKicker}
              </p>
              <LanguageToggle />
            </div>

            <h1
              className="gaa-hero-enter text-[clamp(2.1rem,3.9vw,3.35rem)] font-bold leading-[1.18] tracking-[-0.02em] text-academy-navy"
              style={{ animationDelay: '70ms' }}
            >
              {t.heroTitle}
            </h1>

            <p
              className="gaa-hero-enter text-base sm:text-[17px] text-academy-muted leading-relaxed max-w-xl"
              style={{ animationDelay: '130ms' }}
            >
              {t.heroBody}
            </p>

            <div
              className="gaa-hero-enter flex flex-wrap items-center gap-3.5 pt-1"
              style={{ animationDelay: '190ms' }}
            >
              <Button
                size="lg"
                variant="secondary"
                onClick={onStartPlacement}
                className="group rounded-[16px] px-7 gaa-btn-toy"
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
              <a
                href="#programs"
                className="inline-flex items-center justify-center px-6 py-3 min-h-[46px] rounded-[16px] border-2 border-[#E3D9C3] bg-white text-sm font-semibold text-academy-navy hover:bg-[#FFF8E6] hover:border-academy-gold/60 transition-all duration-150 whitespace-nowrap"
              >
                {t.explorePrograms}
              </a>
            </div>

            <p
              className="gaa-hero-enter text-xs text-academy-subtle pt-1 leading-relaxed"
              style={{ animationDelay: '240ms' }}
            >
              {lang === 'ar'
                ? 'بيئة آمنة ١٠٠٪ للأطفال بإشراف ولي الأمر · معلمون معتمدون · مستويات CEFR واضحة'
                : '100% kid-safe with parent oversight · Certified educators · Clear CEFR levels'}
            </p>
          </div>

          <div className="lg:col-span-6 flex items-center">
            <div
              className="gaa-hero-enter relative w-full"
              style={{ animationDelay: '150ms' }}
            >
              <div className="relative aspect-[4/3] w-full rounded-[32px] overflow-hidden border-4 border-white bg-[#E0F4EF] shadow-[0_18px_45px_rgba(20,36,58,0.12)] group">
                <img
                  src={ACADEMY_IMAGES.hero}
                  alt="Dhad official desert fennec fox mascot waving happily in a sunlit storybook Arabic garden with wooden blocks and glowing stars"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Interactive Floating Speech Bubble (Functional — plays live Arabic pronunciation) */}
              <div className="gaa-float-slow relative sm:absolute -mt-6 sm:mt-0 sm:-bottom-5 inset-x-3 sm:inset-x-auto sm:start-6 bg-white border-2 border-[#EFE4C8] rounded-[22px] px-4 py-3 shadow-[0_10px_28px_rgba(20,36,58,0.1)] flex items-center justify-between gap-4 max-w-sm mx-auto sm:mx-0">
                <div className="min-w-0">
                  <div className="font-arabic-content text-lg sm:text-xl font-bold text-academy-navy leading-snug">
                    أَهْلًا! هَيَّا نَتَعَلَّمُ ضَاد
                  </div>
                  <div className="text-[11px] text-academy-emerald font-medium mt-0.5 truncate">
                    {lang === 'ar'
                      ? 'اضغط للاستماع لصديقك ثعلب الصحراء'
                      : 'Tap to hear your Dhad buddy speak!'}
                  </div>
                </div>
                <ArabicAudioButton text="أهلاً بك! هيا نتعلم العربية مع ضاد" label="" size="md" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Calm Full-Width Structural Trust Strip with Interactive Icons */}
      <div className="bg-academy-navy gaa-geo-pattern-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
          <div className="group flex items-center gap-3.5">
            <InteractiveIconTile tone="dark-gold" size="sm">
              <BookOpen className="w-4 h-4" />
            </InteractiveIconTile>
            <span className="text-white/95 font-medium leading-snug">{t.trustCefr}</span>
          </div>
          <div className="group flex items-center gap-3.5">
            <InteractiveIconTile tone="dark-gold" size="sm">
              <Users className="w-4 h-4" />
            </InteractiveIconTile>
            <span className="text-white/95 font-medium leading-snug">{t.trustAges}</span>
          </div>
          <div className="group flex items-center gap-3.5">
            <InteractiveIconTile tone="dark-gold" size="sm">
              <Video className="w-4 h-4" />
            </InteractiveIconTile>
            <span className="text-white/95 font-medium leading-snug">{t.trustLive}</span>
          </div>
          <div className="group flex items-center gap-3.5">
            <InteractiveIconTile tone="dark-gold" size="sm">
              <ShieldCheck className="w-4 h-4" />
            </InteractiveIconTile>
            <span className="text-white/95 font-medium leading-snug">{t.trustSafe}</span>
          </div>
        </div>
      </div>

      {/* Interactive Kids Arabic Letter Soundboard */}
      <ArabicLetterPlayground />

      {/* Programs Discovery Section (Coursera-inspired filter + detail view) */}
      <section
        id="programs"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 space-y-10"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl sm:text-3xl font-semibold text-academy-navy tracking-tight">
              {t.programsTitle}
            </h2>
            <p className="text-academy-muted leading-relaxed text-base">{t.programsLead}</p>
          </div>
          <Tabs
            value={ageFilter}
            onChange={setAgeFilter}
            options={[
              { id: 'all', label: lang === 'ar' ? 'جميع المسارات' : 'All Tracks', count: displayPrograms.length },
              {
                id: 'kids',
                label: lang === 'ar' ? 'الأطفال' : 'Kids',
                count: displayPrograms.filter((p) => p.targetAgeGroup === 'kids' || p.targetAgeGroup === 'all').length,
              },
              {
                id: 'adults',
                label: lang === 'ar' ? 'البالغون' : 'Adults',
                count: displayPrograms.filter((p) => p.targetAgeGroup === 'adults' || p.targetAgeGroup === 'all').length,
              },
            ]}
          />
        </div>

        {/* Discovery Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-academy-subtle absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={programSearch}
              onChange={(e) => setProgramSearch(e.target.value)}
              placeholder={lang === 'ar' ? 'ابحث في البرامج…' : 'Search programs…'}
              aria-label="Search programs"
              className="w-full rounded-[10px] border border-academy-border bg-academy-surface ps-10 pe-3.5 py-2.5 min-h-[42px] text-sm text-academy-ink placeholder:text-academy-subtle/75 focus:border-academy-emerald focus:outline-none focus:ring-2 focus:ring-academy-emerald/15"
            />
          </div>
          <Select
            aria-label="Filter by CEFR level"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="sm:w-52 bg-academy-surface"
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
          <div className="bg-academy-surface border border-academy-border rounded-[16px] p-10 text-center space-y-3">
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
            {filteredPrograms.map((program, idx) => {
              const progCourses = displayCourses.filter((c) => c.programId === program.id);
              const progLessonCount = displayLessons.filter((l) =>
                progCourses.some((c) => c.id === l.courseId)
              ).length;
              return (
                <Reveal key={program.id} delayMs={idx * 90}>
                  <ProgramCard
                    program={program}
                    imageUrl={
                      program.targetAgeGroup === 'kids' ? ACADEMY_IMAGES.kids : ACADEMY_IMAGES.adults
                    }
                    courseCount={progCourses.length}
                    lessonCount={progLessonCount}
                    onViewDetails={() => {
                      setSelectedProgram(program);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onPrimaryAction={isAuthenticated ? onOpenPortal : onStartPlacement}
                    primaryLabel={isAuthenticated ? t.openPortal : lang === 'ar' ? 'ابدأ الآن' : 'Start'}
                  />
                </Reveal>
              );
            })}
          </div>
        )}

        {/* Free Preview Lessons with Rich 4:3 Photography */}
        {previewLessons.length > 0 && (
          <Reveal className="pt-6 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold text-academy-navy tracking-tight">
                {lang === 'ar' ? 'دروس معاينة مجانية' : 'Sample Free Preview Lessons'}
              </h3>
              <span className="text-xs text-academy-subtle">
                {lang === 'ar'
                  ? 'انقر على أي درس للاستماع للنطق العربي'
                  : 'Select any lesson to inspect the reading passage and audio'}
              </span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {previewLessons.map((lesson, idx) => (
                <Reveal key={lesson.id} delayMs={idx * 80}>
                  <button
                    type="button"
                    onClick={() => setPreviewLesson(lesson)}
                    className="group gaa-card-lift w-full h-full text-start bg-academy-surface border border-academy-border hover:border-academy-emerald/45 rounded-[18px] overflow-hidden cursor-pointer flex flex-col"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-academy-surface-muted border-b border-academy-border">
                      <img
                        src={getPreviewImageForLesson(lesson, idx)}
                        alt={lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-academy-navy/65 via-academy-navy/10 to-transparent" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-academy-surface/92 text-academy-navy flex items-center justify-center shadow-[var(--shadow-card)] transition-transform duration-200 group-hover:scale-110 group-hover:bg-academy-emerald group-hover:text-white">
                          <Play className={`w-5 h-5 ${lang === 'ar' ? 'rotate-180 -ms-0.5' : 'ms-0.5'}`} />
                        </span>
                      </div>
                      <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-[11px] font-mono tabular-nums text-white">
                        <span>
                          CEFR {lesson.levelCode} · {lesson.estimatedMinutes ?? 15} min
                        </span>
                        <span className="font-sans font-medium text-academy-gold-soft">
                          {t.freePreview}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex flex-col flex-1 justify-between gap-3">
                      <div className="font-semibold text-academy-navy text-sm sm:text-base leading-snug group-hover:text-academy-emerald transition-colors">
                        {lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                      </div>
                      <div className="font-arabic-content text-lg text-academy-navy/90 line-clamp-1 pt-2.5 border-t border-academy-border">
                        {lesson.arabicPassage}
                      </div>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          </Reveal>
        )}
      </section>

      {/* 6-Step Methodology & Live Classroom */}
      <section id="methodology" className="bg-academy-surface border-y border-academy-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 space-y-16">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl sm:text-3xl font-semibold text-academy-navy tracking-tight">
              {t.howTitle}
            </h2>
            <p className="text-academy-muted leading-relaxed text-base">
              {lang === 'ar'
                ? 'رحلة تعليمية مترابطة من ست خطوات واضحة تجمع بين التعلم الذاتي والمرافقة الإنسانية.'
                : 'A six-step academic journey connecting self-paced mastery with human-guided live instruction.'}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {journeySteps.map((step, idx) => {
              const cardTints = [
                'bg-[#E4F6F1]/75 border-[#CBECE3]',
                'bg-[#FFF7E2]/90 border-[#F2E0B3]',
                'bg-[#E8F4FC]/85 border-[#C7E0F4]',
                'bg-[#FFEEEA]/80 border-[#F6CEC5]',
                'bg-[#F1ECFA]/80 border-[#DBD0F0]',
                'bg-[#FFF9EB] border-[#EAE0C5]',
              ];
              const tintClass = cardTints[idx % cardTints.length];
              return (
                <Reveal key={step.num} delayMs={idx * 60}>
                  <div
                    className={`group gaa-card-lift h-full ${tintClass} border-2 rounded-[24px] p-6 space-y-4`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <InteractiveIconTile tone={idx % 2 === 1 ? 'gold' : 'emerald'} size="md">
                        {step.icon}
                      </InteractiveIconTile>
                      <span className="font-mono tabular-nums text-xs font-bold text-academy-navy/70 bg-white/80 rounded-full px-3 py-1">
                        {lang === 'ar' ? `الخطوة ${Number(step.num)}` : `Step ${Number(step.num)}`}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-academy-navy group-hover:text-academy-emerald transition-colors">
                        {step.title}
                      </h3>
                      <p className="text-sm text-academy-muted leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* Live Classroom Spotlight */}
          <Reveal className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-4">
            <div className="lg:col-span-7 group rounded-[22px] overflow-hidden border border-academy-border bg-academy-surface-muted aspect-[16/9] shadow-[var(--shadow-card)]">
              <img
                src={ACADEMY_IMAGES.classroom}
                alt="Serene educator teaching studio with tablet, stylus, and neat bookshelf"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="lg:col-span-5 space-y-5">
              <div className="group inline-flex items-center gap-3">
                <InteractiveIconTile tone="emerald" size="sm">
                  <Calendar className="w-4 h-4" />
                </InteractiveIconTile>
                <span className="text-xs font-semibold text-academy-emerald">
                  {lang === 'ar' ? 'جدولة ذكية بتوقيتك المحلي' : 'Timezone-safe live scheduling'}
                </span>
              </div>
              <h3 className="text-2xl font-semibold text-academy-navy tracking-tight">
                {t.classroomTitle}
              </h3>
              <p className="text-sm sm:text-base text-academy-muted leading-relaxed">
                {t.classroomDesc}
              </p>
              <p className="text-xs text-academy-subtle pt-3 border-t border-academy-border">
                {t.classroomSandboxNote}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Academy-Assigned Educators (All 3 with editorial portraits) */}
      <section
        id="teachers"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 space-y-12"
      >
        <Reveal className="max-w-2xl space-y-3">
          <h2 className="text-2xl sm:text-3xl font-semibold text-academy-navy tracking-tight">
            {t.teachersTitle}
          </h2>
          <p className="text-academy-muted leading-relaxed text-base">{t.teachersLead}</p>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-6">
          {displayTeachers.map((teacher, idx) => (
            <Reveal key={teacher.id} delayMs={idx * 80}>
              <TeacherCard teacher={teacher} />
            </Reveal>
          ))}
        </div>

        {/* Why Our Academy — Factual Architectural Pillars with Interactive Icon Tiles */}
        <Reveal className="pt-10 border-t border-academy-border space-y-6">
          <h3 className="text-xl font-semibold text-academy-navy tracking-tight">
            {lang === 'ar' ? 'لماذا يختار المتعلمون والأسر الأكاديمية' : 'Why Learners & Families Choose This Academy'}
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {academyPillars.map((pillar, idx) => (
              <div
                key={idx}
                className="group gaa-card-lift bg-academy-surface border border-academy-border hover:border-academy-emerald/35 rounded-[18px] p-5 space-y-3.5"
              >
                <InteractiveIconTile tone={pillar.tone} size="md">
                  {pillar.icon}
                </InteractiveIconTile>
                <div className="space-y-1.5">
                  <h4 className="text-sm font-semibold text-academy-navy group-hover:text-academy-emerald transition-colors">
                    {pillar.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-academy-muted leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Pricing & Plans */}
      <section id="pricing" className="bg-academy-surface border-y border-academy-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 space-y-12">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl sm:text-3xl font-semibold text-academy-navy tracking-tight">
              {t.pricingTitle}
            </h2>
            <p className="text-academy-muted leading-relaxed text-base">{t.pricingLead}</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {displayPlans.map((plan) => {
              const highlight = plan.code === 'PRIVATE_LIVE';
              return (
                <div
                  key={plan.id}
                  className={`rounded-[18px] p-6 flex flex-col gap-6 border transition-shadow duration-200 ${
                    highlight
                      ? 'bg-academy-navy text-white border-academy-navy shadow-[var(--shadow-card)]'
                      : 'bg-academy-canvas border-academy-border hover:border-academy-border-strong'
                  }`}
                >
                  <div className="space-y-1.5">
                    {highlight && (
                      <div className="text-[11px] font-medium text-academy-gold">
                        {lang === 'ar' ? 'الأكثر تنظيماً للحصص المباشرة' : 'Most structured live pace'}
                      </div>
                    )}
                    <h3 className="font-semibold text-base">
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
                    <span className="text-3xl font-semibold font-mono tabular-nums tracking-tight">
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
                    className={`text-xs space-y-2.5 flex-1 border-t pt-4 ${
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
                      {lang === 'ar' ? 'منهج فصحى بإصدار موثق' : 'Version-locked MSA syllabus'}
                    </li>
                  </ul>

                  <Button
                    variant={highlight ? 'secondary' : 'outline'}
                    size="sm"
                    onClick={() => onSelectPlan(plan)}
                    className="w-full"
                  >
                    {lang === 'ar' ? 'اختر الخطة' : 'Select Plan'}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Certificate Verification + FAQ */}
      <section
        id="verify"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 grid lg:grid-cols-12 gap-12 lg:gap-16"
      >
        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-center gap-2 text-academy-gold">
            <Award className="w-5 h-5 shrink-0" />
            <span className="text-xs font-semibold">
              {lang === 'ar' ? 'سجل التحقق الرسمي' : 'Official Registry'}
            </span>
          </div>
          <h2 className="text-2xl font-semibold text-academy-navy tracking-tight">
            {t.verifyTitle}
          </h2>
          <p className="text-sm text-academy-muted leading-relaxed">{t.verifyLead}</p>

          <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 min-w-0">
              <Input
                type="text"
                value={certCode}
                onChange={(e) => setCertCode(e.target.value)}
                placeholder="GAA-2026-A1-001"
                aria-label="Certificate verification code"
                className="font-mono uppercase bg-academy-surface"
              />
            </div>
            <Button type="submit" disabled={certLoading}>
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
        </div>

        <div className="lg:col-span-7 space-y-5">
          <h2 className="text-2xl font-semibold text-academy-navy tracking-tight">
            {t.faqTitle}
          </h2>
          <div className="divide-y divide-academy-border border-y border-academy-border">
            {ACADEMY_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-start cursor-pointer py-1"
                  >
                    <span className="font-medium text-sm sm:text-base text-academy-navy leading-snug">
                      {lang === 'ar' ? faq.qAr : faq.qEn}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-academy-subtle shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-academy-emerald' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="animate-gaa-in mt-2.5 text-sm text-academy-muted leading-relaxed pe-6">
                      {lang === 'ar' ? faq.aAr : faq.aEn}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Joyful Bottom Call to Action Featuring Cheering Official Dhad Mascot */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <Reveal>
          <div className="relative max-w-7xl mx-auto rounded-[32px] overflow-hidden shadow-[0_18px_42px_rgba(20,36,58,0.14)] bg-gradient-to-br from-[#138572] via-[#126F63] to-[#14243A] text-white gaa-geo-pattern-dark">
            <div className="relative p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="flex flex-col sm:flex-row sm:items-center gap-6 max-w-2xl">
                <DhadMascot size="xl" variant="celebrate" framed floating className="mx-auto sm:mx-0" />
                <div className="space-y-3 text-center sm:text-start">
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
                    {lang === 'ar'
                      ? 'هل أنتم مستعدون لمغامرة ممتعة في لغة الضاد؟'
                      : 'Ready for a joyful Arabic adventure with Dhad?'}
                  </h2>
                  <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                    {lang === 'ar'
                      ? 'جرّب اختبار تحديد المستوى القصير مع صديقك ثعلب الصحراء لتكتشف نقطة البداية الأنسب لطفلك.'
                      : 'Take the quick, friendly placement test with your Desert Fennec Fox buddy to find the perfect starting level.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3 shrink-0">
                <Button
                  size="lg"
                  onClick={onStartPlacement}
                  className="group bg-[#F4B942] hover:bg-[#E5A930] text-academy-navy font-bold rounded-[16px] shadow-[0_4px_0_#BD8517] active:translate-y-[2px]"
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
                {!isAuthenticated && (
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={onSignIn}
                    className="bg-transparent text-white border-white/35 hover:bg-white/10 hover:text-white hover:border-white/60 rounded-[16px]"
                  >
                    {t.signIn}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Organized Multi-Column Academic Footer */}
      <footer className="bg-academy-surface border-t border-academy-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5 font-semibold text-academy-navy">
                <AcademyLogoMark size={30} />
                <div className="flex flex-col leading-none">
                  <span className="text-base font-bold">{t.brandName}</span>
                  <span className="text-[11px] font-medium text-academy-subtle mt-0.5">
                    {lang === 'ar' ? 'العربية بكل سهولة' : 'Arabic Made Effortless'}
                  </span>
                </div>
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
              <ul className="space-y-2 text-xs text-academy-subtle">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="hover:text-academy-navy transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <div className="text-xs font-semibold text-academy-navy">
                {lang === 'ar' ? 'السياسات والأمان' : 'Policies & Safety'}
              </div>
              <ul className="space-y-2 text-xs text-academy-subtle">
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
                <div className="flex items-center gap-1.5 text-xs text-academy-subtle">
                  <Globe2 className="w-3.5 h-3.5 shrink-0" />
                  <span>English / العربية</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-academy-border flex flex-wrap items-center justify-between gap-3 text-xs text-academy-subtle">
            <span>{t.footerRights}</span>
            <span className="font-mono tabular-nums">© {new Date().getFullYear()}</span>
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
    </div>
  );
}
