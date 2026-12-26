import { useEffect, useRef, useState } from 'react';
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
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  CreditCard,
  Globe2,
  GraduationCap,
  LogOut,
  Mail,
  Menu,
  Palette,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import {
  ACADEMY_IMAGES,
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
  Testimonial,
} from '@/src/types/academy';
import {
  AcademyLogoMark,
  ArabicAudioButton,
  Button,
  LanguageToggle,
  Modal,
} from '@/src/components/ui/AcademyUI';
import { Alert, Drawer, Input } from '@/src/components/ui/FormPrimitives';
import { DHAD_EASE, EditorialReveal } from '@/src/components/ui/MotionPrimitives';
import { ProgramDetailsView } from '@/src/components/public/ProgramDetailsView';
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
  onStartPlacement: () => void;
  onSelectPlan: (plan: Plan) => void;
}

interface CourseTierCard {
  id: string;
  code: string;
  levelLabelAr: string;
  levelLabelEn: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  price: string;
  featured?: boolean;
  headerBgClass: string;
  accentTextClass: string;
  targetProgramSlug: string;
  featuresAr: string[];
  featuresEn: string[];
}

export function PublicLandingPage({
  programs,
  courses,
  lessons,
  teachers,
  plans,
  isAuthenticated,
  isAdmin = false,
  userEmail,
  onSignIn,
  onSignUp,
  onSignOut,
  onOpenPortal,
  onOpenAdmin,
  onStartPlacement,
  onSelectPlan,
}: PublicLandingPageProps) {
  const triggerSignUp = onSignUp ?? onSignIn;
  const { lang, t } = useI18n();
  const isAr = lang === 'ar';

  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [previewLesson, setPreviewLesson] = useState<Lesson | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [policyModal, setPolicyModal] = useState<'privacy' | 'safety' | 'terms' | null>(null);

  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [certCode, setCertCode] = useState('');
  const [certLoading, setCertLoading] = useState(false);
  const [certResult, setCertResult] = useState<PublicCertificate | null | 'not_found'>(null);
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);

  const heroSlides = [
    {
      id: 'muslim_learner',
      src: ACADEMY_IMAGES.heroMuslimWoman,
      altAr: 'متعلمة مسلمة تبتسم وتحيّي معلمتها خلال حصة لغة عربية مباشرة عبر الإنترنت',
      altEn: 'Diverse smiling Muslim learner waving during a live 1:1 online Arabic class',
      captionAr: 'حصص فردية مباشرة للمسلمين حول العالم',
      captionEn: 'Live 1:1 classes for global learners',
      objectPosition: 'object-center',
    },
    {
      id: 'quran_light',
      src: ACADEMY_IMAGES.heroQuran,
      altAr: 'مصحف مفتوح على حامل خشبي مع مسبحة في ضوء الصباح الهادئ',
      altEn: 'Open Arabic Quran Mushaf on a wooden stand with prayer beads in warm morning light',
      captionAr: 'تعلّم لغة القرآن الكريم بفهم وطلاقة',
      captionEn: 'Connect deeply with the language of the Quran',
      objectPosition: 'object-center',
    },
    {
      id: 'global_boy',
      src: ACADEMY_IMAGES.heroGlobalBoy,
      altAr: 'طالب صغير من غير الناطقين بالعربية يبتسم أثناء تعلم العربية عبر الحاسوب',
      altEn: 'Smiling young learner with headphones showing his Arabic notebook during an online lesson',
      captionAr: 'دروس ممتعة وتفاعلية للأطفال والكبار',
      captionEn: 'Engaging lessons for kids and adults',
      objectPosition: 'object-top',
    },
    {
      id: 'calligraphy_pen',
      src: ACADEMY_IMAGES.heroCalligraphyHand,
      altAr: 'يد تكتب الخط العربي بقلم قصب تقليدي على ورق دافئ مع ظلال أغصان الزيتون',
      altEn: 'Hand writing graceful Arabic calligraphy with a bamboo reed pen in warm sunlight',
      captionAr: 'إتقان القراءة والكتابة والخط العربي',
      captionEn: 'Master reading, writing, and Arabic script',
      objectPosition: 'object-center',
    },
  ];

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveHeroSlide((prev) => (prev + 1) % 4);
    }, 5800);
    return () => window.clearInterval(timer);
  }, []);

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollY } = useScroll();
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(heroScroll, [0, 1], [0, 64]);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const scrolled = latest > 56;
    if (scrolled !== headerScrolled) setHeaderScrolled(scrolled);
    const shouldShowTop = latest > 480;
    if (shouldShowTop !== showScrollTop) setShowScrollTop(shouldShowTop);
  });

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

  // Prefer the monthly guided plan (~$59) so checkout maps to a real active plan
  const featuredMonthlyPlan =
    displayPlans.find((pl) => pl.billingType === 'monthly' && pl.priceUsd >= 45 && pl.priceUsd <= 75) ??
    displayPlans.find((pl) => pl.billingType === 'monthly') ??
    displayPlans[0] ??
    SEED_PLANS[1];

  const handleOpenSyllabus = (slugHint: string) => {
    const found =
      displayPrograms.find((p) => p.slug === slugHint) ??
      displayPrograms[0] ??
      (SEED_PROGRAMS[0] as Program);
    setSelectedProgram(found);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  const navLinks = [
    { href: '#top', label: isAr ? 'الرئيسية' : 'Home' },
    { href: '#classes', label: isAr ? 'المستويات' : 'Classes' },
    { href: '#benefits', label: isAr ? 'المزايا' : 'Benefits' },
    { href: '#pricing', label: isAr ? 'الباقة' : 'Pricing' },
    { href: '#faq', label: isAr ? 'الأسئلة' : 'FAQ' },
  ];

  const valuePillars = [
    {
      icon: UserCheck,
      title: isAr ? 'تعلّم مخصّص لك' : 'Personalized Learning',
      desc: isAr
        ? 'نُصمّم الدروس والجدول وفق مستوى الطالب وعمره وأهدافه الخاصة مع متابعة مستمرة.'
        : 'Lessons and pace adapt to each learner’s age, goals, and personal weekly schedule.',
    },
    {
      icon: Palette,
      title: isAr ? 'اللغة والثقافة العربية' : 'Arabic Language & Culture',
      desc: isAr
        ? 'نجمع بين إتقان الفصحى والخط العربي والقصص والتراث لتبقى تجربة التعلّم ممتعة وحيّة.'
        : 'We unite Modern Standard Arabic with calligraphy, stories, history, and living culture.',
    },
    {
      icon: GraduationCap,
      title: isAr ? 'الأدوات الصحيحة للتقدّم' : 'The Right Tools for Progress',
      desc: isAr
        ? 'منصة تعليمية منظّمة بنطق عربي واضح واختبار تحديد مستوى وتقارير تقدّم لأولياء الأمور.'
        : 'Clear audio pronunciation, structured level placement, and transparent progress tracking.',
    },
  ];

  const planFeatures = isAr
    ? [
        '12 حصة شهرية (3 حصص أسبوعياً × 45 دقيقة)',
        'حصص فردية مباشرة 1:1 مع معلم ناطق بالعربية',
        'أنشطة ثقافية متنوعة: الخط، القصص، التاريخ والفنون',
        'تلاوة القرآن الكريم وحفظه (اختياري حسب رغبة الطالب)',
        'قراءة وكتابة مشكولة مع نطق صوتي واضح',
        'مناسب من المبتدئ التام حتى المستوى المتقدم',
      ]
    : [
        '12 monthly classes (3× per week · 45 minutes)',
        'Live 1:1 sessions with native Arabic educators',
        'Themed cultural activities: calligraphy, stories & history',
        'Optional Quranic recitation & memorization support',
        'Vowelized reading, writing, and crisp native audio',
        'Tailored tracks from complete beginner to advanced',
      ];

  const courseTiers: CourseTierCard[] = [
    {
      id: 'arabic_100',
      code: 'ARABIC 100',
      levelLabelAr: 'الأساسي',
      levelLabelEn: 'BASIC',
      titleAr: 'التأسيس والقراءة الأولى',
      titleEn: 'Foundations & Script',
      summaryAr:
        'مثالي للمبتدئين والأطفال لبناء ثقة سريعة في الحروف والحركات والقراءة والتحيات اليومية.',
      summaryEn:
        'Ideal for beginners and children building confidence in script, vowels, reading, and everyday phrases.',
      price: '$59.99',
      headerBgClass: 'bg-abc-green-deep',
      accentTextClass: 'text-abc-green-deep',
      targetProgramSlug: 'msa-foundations-kids',
      featuresAr: [
        'تعلّم الحروف العربية والخط العربي الأساسي',
        'القراءة السليمة بالتشكيل والحركات القصيرة',
        'ضبط النطق الصحيح للمخارج والحروف',
        'حصص فردية 1:1 مع معلم متخصص',
        'خيار تلاوة القرآن الكريم للمبتدئين',
      ],
      featuresEn: [
        'Arabic script fundamentals & introductory calligraphy',
        'Guided reading with clear short vowels (Harakat)',
        'Accurate pronunciation of core Arabic sounds',
        '1:1 live classes with a dedicated native teacher',
        'Optional beginner Quranic recitation practice',
      ],
    },
    {
      id: 'arabic_200',
      code: 'ARABIC 200',
      levelLabelAr: 'المتوسط',
      levelLabelEn: 'INTERMEDIATE',
      titleAr: 'المحادثة والطلاقة العملية',
      titleEn: 'Conversation & Fluency',
      summaryAr:
        'للطلاب الذين يتقنون الأساسيات ويرغبون في التحدّث بطلاقة وقراءة النصوص والقصص بثقة.',
      summaryEn:
        'Designed for learners ready to hold fluent conversations, expand vocabulary, and read longer texts.',
      price: '$59.99',
      featured: true,
      headerBgClass: 'bg-abc-olive',
      accentTextClass: 'text-abc-olive',
      targetProgramSlug: 'msa-mastery-adults',
      featuresAr: [
        'نطق سلس وتطوير الثقة في المحادثة اليومية',
        'حوارات تفاعلية وتمارين استماع واقعية',
        'قراءة مكثّفة للقصص والمقالات المبسّطة',
        'حصص فردية 1:1 مع تصحيح فوري ومباشر',
        'تعزيز القواعد العملية وبناء الجمل المتماسكة',
      ],
      featuresEn: [
        'Fluent pronunciation and confident speaking rhythm',
        'Interactive conversation and active listening drills',
        'Intensive reading across stories and modern articles',
        '1:1 live coaching with immediate educator feedback',
        'Practical grammar for cohesive sentence building',
      ],
    },
    {
      id: 'arabic_300',
      code: 'ARABIC 300',
      levelLabelAr: 'المتقدم',
      levelLabelEn: 'ADVANCED',
      titleAr: 'الكتابة الرسمية والإلقاء',
      titleEn: 'Writing & Public Speaking',
      summaryAr:
        'مسار متعمّق لإتقان التعبير الأكاديمي والإعلامي والكتابة المتقنة والتحدّث بثقة أمام الجمهور.',
      summaryEn:
        'For dedicated learners mastering technical prose, media Arabic, formal rhetoric, and public speaking.',
      price: '$59.99',
      headerBgClass: 'bg-abc-green-dark',
      accentTextClass: 'text-abc-green-dark',
      targetProgramSlug: 'msa-mastery-adults',
      featuresAr: [
        'مهارات الكتابة المتقدمة والتعبير الرسمي والأكاديمي',
        'تحليل المقالات والنصوص الأدبية والإخبارية',
        'التدريب على الإلقاء والخطابة والثقة في الحوار',
        'حصص فردية 1:1 مع معلم خبير في الفصحى',
        'شهادة إتمام موثقة قابلة للتحقق العام',
      ],
      featuresEn: [
        'Advanced formal, technical, and academic writing',
        'Critical reading of news, essays, and literature',
        'Guided public speaking and articulate presentation',
        '1:1 live mentorship with senior MSA educators',
        'Official publicly verifiable completion certificate',
      ],
    },
  ];

  const keyBenefits = [
    {
      icon: Calendar,
      title: isAr ? 'جدول مرن يناسبك' : 'Classes Tailored to Your Schedule',
      desc: isAr
        ? 'اختر الأوقات التي تناسبك أو تناسب عائلتك مع توافق تلقائي مع منطقتك الزمنية.'
        : 'Pick lesson slots that fit your family routine with automatic timezone matching.',
    },
    {
      icon: CreditCard,
      title: isAr ? 'خيارات دفع مرنة وآمنة' : 'All Types of Payments',
      desc: isAr
        ? 'إدارة اشتراك واضحة وآمنة مع عزل كامل لصفحات الدفع عن حسابات الأطفال.'
        : 'Clear billing options with payment controls strictly hidden from child accounts.',
    },
    {
      icon: BookOpen,
      title: isAr ? 'أنشطة تعلّم فريدة' : 'Unique Learning Activities',
      desc: isAr
        ? 'محتوى ثري يمزج القراءة المشكولة والقصص والخط العربي والمحادثة الحيّة.'
        : 'Engaging lessons blending stories, calligraphy, culture, and live conversation.',
    },
    {
      icon: Users,
      title: isAr ? 'حصص فردية مع ناطقين بالعربية' : '1:1 Classes with Native Speakers',
      desc: isAr
        ? 'تعلّم مباشرة مع معلمين مؤهلين يجمعون بين إتقان الفصحى والقدرة على الشرح المبسط.'
        : 'Study directly with vetted native educators skilled at explaining Arabic clearly.',
    },
  ];

  const enrollmentSteps = [
    {
      num: '01',
      title: isAr ? 'سجّل حسابك' : 'Register',
      desc: isAr
        ? 'أنشئ حسابك المجاني في دقائق، وأضف ملف طفلك إذا كنت ولي أمر.'
        : 'Create your free account in minutes and link a child profile if enrolling a student.',
    },
    {
      num: '02',
      title: isAr ? 'حدّد مستواك وموعدك' : 'Meet & Place Your Level',
      desc: isAr
        ? 'أجرِ اختبار تحديد المستوى السريع واختر الموعد الأنسب للتعارف مع الأكاديمية.'
        : 'Complete a short placement check and choose a convenient time for your virtual meet.',
    },
    {
      num: '03',
      title: isAr ? 'ابدأ حصتك المجانية' : 'Start Your Free Trial',
      desc: isAr
        ? 'التقِ بمعلمك المخصص واستمتع بأولى حصصك الفردية قبل أي التزام مالي.'
        : 'Meet your assigned teacher and enjoy your first live 1:1 lesson completely free.',
    },
  ];

  const faqs = [
    {
      q: isAr ? 'كيف أحجز الحصة التجريبية المجانية؟' : 'How do I register for a free trial class?',
      a: isAr
        ? 'اضغط على زر «ابدأ تجربتك المجانية»، أكمل اختبار تحديد المستوى القصير أو أنشئ حسابك، وسنطابقك مباشرة مع معلم مناسب لتحديد موعد حصتك الأولى مجاناً.'
        : 'Click “Start Free Trial”, complete the quick placement check or create an account, and we will match you with an educator to schedule your complimentary first session.',
    },
    {
      q: isAr
        ? 'هل يمكن تخصيص الدروس حسب اهتمامات الطالب؟'
        : 'Can classes be personalized to specific interests?',
      a: isAr
        ? 'نعم بكل تأكيد. يكيّف معلمونا الأنشطة والأمثلة لتشمل الخط العربي، الشعر، التاريخ، الثقافة اليومية، أو تلاوة القرآن الكريم وحفظه حسب هدف الطالب أو ولي الأمر.'
        : 'Yes. Educators tailor activities around each student’s interests—including calligraphy, poetry, history, culture, cooking vocabulary, or Quranic recitation.',
    },
    {
      q: isAr ? 'كم مدة الحصة وعدد الحصص شهرياً؟' : 'How long are the classes and how often do we meet?',
      a: isAr
        ? 'تشمل الباقة الشهرية 12 حصة فردية (3 حصص أسبوعياً × 45 دقيقة لكل حصة) بجدول مرن يتناسب مع توقيتك المحلي.'
        : 'The monthly plan includes 12 live 1:1 classes (3 lessons per week, 45 minutes each) scheduled flexibly in your local timezone.',
    },
    {
      q: isAr ? 'كيف تضمن الأكاديمية سلامة الأطفال؟' : 'How are children kept safe on the platform?',
      a: isAr
        ? 'ترتبط ملفات الأطفال بحساب ولي الأمر بموافقة صريحة، وتُخفى كافة خيارات الدفع والفواتير عن واجهة الطفل، وتصل تقارير الحصص مباشرة إلى ولي الأمر.'
        : 'Child profiles require linked parental consent, hide all billing and payment screens from the learner interface, and share teacher reports directly with parents.',
    },
  ];

  const previewModal = (
    <Modal
      open={previewLesson !== null}
      onClose={() => setPreviewLesson(null)}
      title={previewLesson ? (isAr ? previewLesson.titleAr : previewLesson.titleEn) : ''}
      subtitle={
        previewLesson
          ? `CEFR ${previewLesson.levelCode} · ${previewLesson.estimatedMinutes ?? 15} min · ${t.freePreview}`
          : undefined
      }
      maxWidth="max-w-xl"
    >
      {previewLesson && (
        <div className="space-y-5">
          <div className="bg-abc-sage-mist border border-abc-sage-border rounded-2xl p-5 sm:p-6 space-y-4">
            <p className="font-arabic-display text-2xl sm:text-[28px] leading-[1.9] text-abc-charcoal">
              {previewLesson.arabicPassage}
            </p>
            {previewLesson.transliteration && (
              <p className="text-xs sm:text-sm text-abc-muted italic">
                {previewLesson.transliteration}
              </p>
            )}
            {previewLesson.arabicPassage && (
              <ArabicAudioButton
                text={previewLesson.arabicPassage}
                label={isAr ? 'استماع للنص' : 'Listen to Arabic'}
              />
            )}
          </div>
          <p className="text-sm text-abc-muted leading-relaxed">
            {previewLesson.englishExplanation}
          </p>
          <div className="pt-3 border-t border-abc-sage-border flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setPreviewLesson(null)}>
              {t.close}
            </Button>
            <Button
              size="sm"
              className="bg-abc-green-deep hover:bg-abc-green-dark text-white"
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

  const verifyModal = (
    <Modal
      open={verifyModalOpen}
      onClose={() => {
        setVerifyModalOpen(false);
        setCertResult(null);
      }}
      title={t.verifyTitle}
      subtitle={
        isAr
          ? 'أدخل رمز الشهادة الرسمي للتحقق من صحتها في سجل الأكاديمية.'
          : 'Enter an official certificate code to verify its record on the academy registry.'
      }
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleVerify} className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <Input
            value={certCode}
            onChange={(e) => setCertCode(e.target.value)}
            placeholder={isAr ? 'مثال: GAA-2026-A1-001' : 'e.g. GAA-2026-A1-001'}
            aria-label={t.verifyTitle}
            className="flex-1"
            dir="ltr"
          />
          <Button
            type="submit"
            disabled={certLoading || !certCode.trim()}
            className="bg-abc-green-deep hover:bg-abc-green-dark text-white px-5"
          >
            {certLoading ? (isAr ? 'جارٍ التحقق…' : 'Checking…') : isAr ? 'تحقّق' : 'Verify'}
          </Button>
        </div>
        {certResult === 'not_found' && (
          <Alert tone="warning">
            {isAr
              ? 'لم يتم العثور على شهادة مطابقة لهذا الرمز.'
              : 'No certificate matched that verification code.'}
          </Alert>
        )}
        {certResult && certResult !== 'not_found' && (
          <Alert tone="success">
            <div className="space-y-1">
              <div className="font-semibold">
                {certResult.studentFirstName} —{' '}
                {isAr ? certResult.programTitleAr : certResult.programTitleEn}
              </div>
              <div className="text-xs font-mono tabular-nums">
                {certResult.verificationCode} · CEFR {certResult.levelCode} ·{' '}
                {certResult.issuedAtIso.slice(0, 10)}
              </div>
            </div>
          </Alert>
        )}
      </form>
    </Modal>
  );

  // Preserve standalone syllabus / program details view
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
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-abc-charcoal overflow-x-clip">
        {/* Clean 3-Zone Top Bar (Translucent over Sana'a Hero -> Crisp White on Scroll) */}
        <header
          className={`fixed top-0 inset-x-0 z-40 transition-all duration-250 ${
            headerScrolled
              ? 'bg-white/95 backdrop-blur-md border-b border-abc-sage-border shadow-[0_2px_16px_rgba(44,80,38,0.06)] text-abc-charcoal'
              : 'bg-gradient-to-b from-black/55 to-transparent text-white'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-6">
            {/* Zone 1: Brand Wordmark */}
            <a
              href="#top"
              className="flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:rounded-lg"
            >
              <AcademyLogoMark size={34} />
              <span
                className={`font-display-editorial font-bold text-xl leading-none transition-colors ${
                  headerScrolled ? 'text-abc-green-dark' : 'text-white'
                }`}
              >
                {t.brandName}
              </span>
            </a>

            {/* Zone 2: Clean Single-Line Nav Links */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-8 text-sm font-medium"
            >
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap shrink-0 transition-colors border-b-2 border-transparent py-1 ${
                    headerScrolled
                      ? 'text-abc-charcoal/85 hover:text-abc-green-deep hover:border-abc-sage'
                      : 'text-white/90 hover:text-white hover:border-abc-gold'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Zone 3: Language Switch + Primary Action */}
            <div className="flex items-center gap-2.5 shrink-0">
              <LanguageToggle
                className={
                  headerScrolled
                    ? 'hidden sm:inline-flex'
                    : 'hidden sm:inline-flex !bg-white/15 !border-white/30 !text-white hover:!bg-white/25'
                }
              />

              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={isAdmin && onOpenAdmin ? onOpenAdmin : onOpenPortal}
                    className={`hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      headerScrolled
                        ? 'bg-abc-green-deep text-white hover:bg-abc-green-dark'
                        : 'bg-abc-gold text-abc-charcoal hover:bg-abc-gold-bright'
                    }`}
                  >
                    {isAdmin && onOpenAdmin && <ShieldCheck className="w-4 h-4 shrink-0" />}
                    <span>
                      {isAdmin && onOpenAdmin
                        ? isAr
                          ? 'لوحة التحكم'
                          : 'Admin'
                        : t.openPortal}
                    </span>
                  </button>
                  {onSignOut && (
                    <button
                      type="button"
                      onClick={onSignOut}
                      aria-label={t.signOut}
                      title={userEmail ? `${t.signOut} (${userEmail})` : t.signOut}
                      className={`hidden sm:inline-flex p-2 rounded-lg transition-colors cursor-pointer ${
                        headerScrolled
                          ? 'text-abc-muted hover:text-academy-error hover:bg-abc-sage-soft'
                          : 'text-white/85 hover:text-white hover:bg-white/15'
                      }`}
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className={`hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    headerScrolled
                      ? 'bg-abc-green-deep text-white hover:bg-abc-green-dark'
                      : 'bg-abc-gold text-abc-charcoal hover:bg-abc-gold-bright'
                  }`}
                >
                  {isAr ? 'تسجيل الدخول' : 'Log In'}
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className={`lg:hidden p-2 rounded-lg border transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center ${
                  headerScrolled
                    ? 'border-abc-sage-border text-abc-charcoal hover:bg-abc-sage-soft'
                    : 'border-white/35 text-white hover:bg-white/15'
                }`}
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        <Drawer
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          title={t.brandName}
        >
          <div className="flex flex-col h-full justify-between gap-6">
            <nav className="flex flex-col divide-y divide-abc-sage-border">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 text-sm font-medium text-abc-charcoal hover:text-abc-green-deep transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setVerifyModalOpen(true);
                }}
                className="py-3.5 text-start text-sm font-medium text-abc-charcoal hover:text-abc-green-deep transition-colors cursor-pointer"
              >
                {t.navVerify}
              </button>
            </nav>

            <div className="space-y-3 pt-4 border-t border-abc-sage-border">
              <PWAInstallButton variant="drawer" />
              <LanguageToggle className="w-full justify-center" />
              <Button
                className="w-full bg-abc-gold hover:bg-abc-gold-bright text-abc-charcoal font-bold"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onStartPlacement();
                }}
              >
                {isAr ? 'ابدأ تجربتك المجانية' : 'Start Free Trial'}
              </Button>
              {isAuthenticated ? (
                <div className="space-y-2">
                  <Button
                    className="w-full bg-abc-green-deep hover:bg-abc-green-dark text-white"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      if (isAdmin && onOpenAdmin) onOpenAdmin();
                      else onOpenPortal();
                    }}
                  >
                    {isAdmin && onOpenAdmin
                      ? isAr
                        ? 'لوحة التحكم'
                        : 'Admin Console'
                      : t.openPortal}
                  </Button>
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
                <div className="space-y-2">
                  <Button
                    className="w-full bg-abc-green-deep hover:bg-abc-green-dark text-white"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      triggerSignUp();
                    }}
                  >
                    {isAr ? 'إنشاء حساب مجاني' : 'Create Free Account'}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSignIn();
                    }}
                  >
                    {isAr ? 'تسجيل الدخول' : 'Log In'}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Drawer>

        {/* 1. Full-Bleed Cinematic Hero Reel (Arabic & Quran for Global Muslim Learners) */}
        <section
          id="top"
          ref={heroRef}
          className="relative min-h-[80vh] max-h-[820px] flex items-center justify-center overflow-hidden bg-abc-green-dark"
        >
          {/* Smooth Auto-Advancing Ken Burns Crossfade Backdrop */}
          <motion.div
            style={{ y: heroBgY }}
            className="absolute inset-0 will-change-transform"
            aria-hidden="true"
          >
            {heroSlides.map((slide, idx) => {
              const isActive = idx === activeHeroSlide;
              return (
                <motion.img
                  key={slide.id}
                  src={slide.src}
                  alt={isAr ? slide.altAr : slide.altEn}
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    scale: isActive ? 1.07 : 1.0,
                  }}
                  transition={{
                    opacity: { duration: 1.15, ease: 'easeInOut' },
                    scale: { duration: 6.4, ease: 'linear' },
                  }}
                  className={`absolute inset-0 w-full h-full object-cover ${slide.objectPosition}`}
                  referrerPolicy="no-referrer"
                />
              );
            })}
          </motion.div>

          {/* Measured Warm Charcoal-Forest Contrast Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#162216]/72 via-[#1a2919]/58 to-[#142014]/82"
          />

          {/* Centered Confident Hero Copy */}
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-24 text-center text-white space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: DHAD_EASE }}
              className="text-sm sm:text-base font-medium tracking-wide text-abc-gold-bright"
            >
              {isAr
                ? 'أكاديمية ضَاد · تعلّم العربية ولغة القرآن لجميع الأعمار'
                : 'Dhad Academy · Arabic & Quranic Foundations for All Ages'}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: DHAD_EASE }}
              className="font-display-editorial text-[clamp(2.35rem,5vw,4.1rem)] font-bold leading-[1.15] text-white"
            >
              {isAr
                ? 'أنت تحدّد أهدافك، ونحن نُنجز الباقي'
                : 'You Define Your Goals, We Do the Rest.'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18, ease: DHAD_EASE }}
              className="text-base sm:text-xl text-white/90 leading-relaxed max-w-2xl mx-auto"
            >
              {isAr
                ? 'بوابة دافئة ومبسّطة لغير الناطقين بالعربية والمسلمين حول العالم — حصص فردية مباشرة مع معلمين متقنين وشرح واضح.'
                : 'A welcoming, structured path for Muslims and non-native learners worldwide — live 1:1 classes with caring native educators.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.28, ease: DHAD_EASE }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3"
            >
              <button
                type="button"
                onClick={onStartPlacement}
                className="group inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-lg bg-abc-gold hover:bg-abc-gold-bright text-abc-charcoal font-bold text-base shadow-[0_14px_30px_rgba(0,0,0,0.28)] transition-all duration-200 cursor-pointer whitespace-nowrap min-h-[48px]"
              >
                <span>{isAr ? 'ابدأ تجربتك المجانية' : 'Start Free Trial'}</span>
                <ArrowRight
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isAr ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'
                  }`}
                />
              </button>

              <a
                href="#classes"
                className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-white/50 text-white hover:bg-white/15 font-semibold text-sm sm:text-base transition-colors whitespace-nowrap min-h-[48px]"
              >
                {isAr ? 'استعرض المستويات' : 'Explore Classes'}
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="pt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs sm:text-sm text-white/85"
            >
              <span>{isAr ? '12 حصة شهرية' : '12 monthly classes'}</span>
              <span aria-hidden="true">·</span>
              <span>{isAr ? 'حصص فردية 1:1' : '1:1 native teachers'}</span>
              <span aria-hidden="true">·</span>
              <span>{isAr ? 'حصة تجريبية مجانية' : 'Free trial included'}</span>
            </motion.div>
          </div>

          {/* Quiet Scene Caption + Clickable Reel Switcher */}
          <div className="absolute bottom-6 inset-x-0 z-10 flex flex-col items-center gap-2.5 px-4">
            <AnimatePresence mode="wait">
              <motion.span
                key={heroSlides[activeHeroSlide].id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className="text-xs font-medium text-white/80 tracking-wide text-center"
              >
                {isAr
                  ? heroSlides[activeHeroSlide].captionAr
                  : heroSlides[activeHeroSlide].captionEn}
              </motion.span>
            </AnimatePresence>

            <div className="flex items-center gap-2" role="tablist" aria-label="Hero showcase scenes">
              {heroSlides.map((slide, idx) => {
                const isActive = idx === activeHeroSlide;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={isAr ? slide.captionAr : slide.captionEn}
                    onClick={() => setActiveHeroSlide(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive ? 'w-9 bg-abc-gold' : 'w-4 bg-white/40 hover:bg-white/65'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Subtle Botanical Sage Base Accent Line */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 h-1.5 bg-gradient-to-r from-abc-green-deep via-abc-sage to-abc-olive"
          />
        </section>

        {/* 2. Three Value Pillars Strip */}
        <section className="bg-white border-b border-abc-sage-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <div className="grid md:grid-cols-3 gap-10 lg:gap-12">
              {valuePillars.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <EditorialReveal
                    key={pillar.title}
                    delay={idx * 0.08}
                    className="text-center space-y-3.5 px-2"
                  >
                    <div className="mx-auto w-14 h-14 rounded-2xl bg-abc-sage-soft text-abc-green-deep flex items-center justify-center">
                      <Icon className="w-7 h-7" strokeWidth={1.75} />
                    </div>
                    <h2 className="font-display-editorial text-xl font-bold text-abc-charcoal">
                      {pillar.title}
                    </h2>
                    <p className="text-sm sm:text-[15px] text-abc-muted leading-relaxed max-w-sm mx-auto">
                      {pillar.desc}
                    </p>
                  </EditorialReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Simple Monthly Plan Spotlight ($59.99 / mo) */}
        <section id="pricing" className="bg-abc-sage-mist border-b border-abc-sage-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <EditorialReveal className="lg:col-span-6 space-y-6">
                <p className="text-sm font-semibold text-abc-green-deep">
                  {isAr ? 'الباقة الشهرية الموحّدة' : 'Simple Monthly Plan'}
                </p>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-display-editorial text-4xl sm:text-5xl font-bold text-abc-green-dark tabular-nums">
                      $59.99
                    </span>
                    <span className="text-lg font-medium text-abc-muted">
                      {isAr ? '/ شهرياً' : '/ per month'}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-abc-olive">
                    {isAr
                      ? 'تشمل حصة تجريبية مجانية بالكامل قبل بدء الاشتراك'
                      : 'Includes a complimentary Free Trial lesson before billing'}
                  </p>
                </div>

                <ul className="space-y-3 pt-1">
                  {planFeatures.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm sm:text-[15px] text-abc-charcoal leading-relaxed"
                    >
                      <span className="mt-1 w-5 h-5 rounded-full bg-abc-sage/30 text-abc-green-dark flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onSelectPlan(featuredMonthlyPlan)}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-abc-gold hover:bg-abc-gold-bright text-abc-charcoal font-bold text-sm sm:text-base shadow-[0_8px_20px_rgba(230,190,41,0.28)] transition-all duration-200 cursor-pointer whitespace-nowrap min-h-[46px]"
                  >
                    <span>{isAr ? 'احجز تجربتك المجانية' : 'Claim Free Trial'}</span>
                    <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={onStartPlacement}
                    className="text-sm font-semibold text-abc-green-deep hover:text-abc-green-dark underline underline-offset-4 cursor-pointer"
                  >
                    {isAr ? 'أو حدّد مستواك أولاً' : 'Or take placement check'}
                  </button>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.1} className="lg:col-span-6">
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-gradient-to-br from-abc-sage-soft to-abc-olive-soft shadow-[0_20px_50px_rgba(44,80,38,0.12)]">
                  <img
                    src={ACADEMY_IMAGES.kidsStudyPhoto}
                    alt={
                      isAr
                        ? 'أطفال يتعلمون اللغة العربية بسعادة مع الكتب المصورة والأجهزة اللوحية'
                        : 'Smiling children learning Arabic together with an illustrated storybook and tablet'
                    }
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </EditorialReveal>
            </div>
          </div>
        </section>

        {/* 4. Three-Tier Course Cards: Arabic 100 / 200 / 300 with Free Trial Badge */}
        <section id="classes" className="bg-white border-b border-abc-sage-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 space-y-12">
            <EditorialReveal className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-sm font-semibold text-abc-green-deep">
                {isAr ? 'اختر المسار المناسب لك' : 'Choose Your Level'}
              </p>
              <h2 className="font-display-editorial text-3xl sm:text-4xl font-bold text-abc-charcoal">
                {isAr ? 'مستويات تعلّم العربية' : 'Arabic Classes'}
              </h2>
              <p className="text-sm sm:text-base text-abc-muted leading-relaxed">
                {isAr
                  ? 'ثلاثة مستويات واضحة متدرجة من التأسيس حتى الطلاقة المتقدمة، وتبدأ جميعها بحصة تجريبية مجانية.'
                  : 'Three clear, progressive tiers from beginner foundations to advanced fluency—each starting with a free trial.'}
              </p>
            </EditorialReveal>

            <div className="grid md:grid-cols-3 gap-7 items-stretch">
              {courseTiers.map((tier, idx) => (
                <EditorialReveal
                  key={tier.id}
                  delay={idx * 0.08}
                  className="flex flex-col h-full"
                >
                  <div
                    className={`flex flex-col h-full rounded-2xl overflow-hidden bg-white transition-transform duration-200 hover:-translate-y-1 ${
                      tier.featured
                        ? 'border-2 border-abc-olive shadow-[0_18px_42px_rgba(111,117,35,0.14)]'
                        : 'border border-abc-sage-border shadow-[0_10px_28px_rgba(44,80,38,0.06)]'
                    }`}
                  >
                    {/* Clean Colored Level Header Band */}
                    <div className={`${tier.headerBgClass} text-white px-6 py-7 space-y-2.5 text-center`}>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-abc-gold text-abc-charcoal text-xs font-bold tracking-wide">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>{isAr ? 'تجربة مجانية' : 'Free Trial'}</span>
                      </div>

                      <div className="font-mono text-xs tracking-widest text-white/85 pt-1">
                        {tier.code}
                      </div>

                      <h3 className="font-display-editorial text-2xl sm:text-[26px] font-bold leading-snug">
                        {isAr ? tier.levelLabelAr : tier.levelLabelEn}
                      </h3>

                      <p className="text-xs sm:text-sm text-white/90">
                        {isAr ? tier.titleAr : tier.titleEn}
                      </p>
                    </div>

                    {/* Price + Features Body */}
                    <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between gap-6">
                      <div className="space-y-5">
                        <div className="text-center pb-5 border-b border-abc-sage-border">
                          <div className="flex items-baseline justify-center gap-1.5">
                            <span
                              className={`font-display-editorial text-3xl sm:text-4xl font-bold tabular-nums ${tier.accentTextClass}`}
                            >
                              {tier.price}
                            </span>
                            <span className="text-xs sm:text-sm text-abc-muted">
                              {isAr ? '/ شهرياً' : '/ per month'}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-abc-muted leading-relaxed mt-2.5">
                            {isAr ? tier.summaryAr : tier.summaryEn}
                          </p>
                        </div>

                        <ul className="space-y-3">
                          {(isAr ? tier.featuresAr : tier.featuresEn).map((feat) => (
                            <li
                              key={feat}
                              className="flex items-start gap-2.5 text-sm text-abc-charcoal leading-snug"
                            >
                              <Check
                                className={`w-4 h-4 shrink-0 mt-0.5 ${tier.accentTextClass}`}
                                strokeWidth={2.4}
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2.5 pt-2">
                        <button
                          type="button"
                          onClick={onStartPlacement}
                          className={`w-full py-3 px-5 rounded-lg text-sm font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[44px] ${
                            tier.featured
                              ? 'bg-abc-gold hover:bg-abc-gold-bright text-abc-charcoal'
                              : 'bg-abc-green-deep hover:bg-abc-green-dark text-white'
                          }`}
                        >
                          {isAr ? 'ابدأ تجربتك المجانية' : 'Start Free Trial'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenSyllabus(tier.targetProgramSlug)}
                          className="w-full py-1.5 text-xs font-semibold text-abc-muted hover:text-abc-green-deep transition-colors cursor-pointer"
                        >
                          {isAr ? 'عرض تفاصيل المنهج' : 'View Full Syllabus'}
                        </button>
                      </div>
                    </div>
                  </div>
                </EditorialReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Four Benefits Grid & Cultural / Live Study Gallery */}
        <section id="benefits" className="bg-abc-sage-soft border-b border-abc-sage-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
            <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
              <EditorialReveal className="lg:col-span-6 space-y-8">
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-abc-green-deep">
                    {isAr ? 'ماذا يتعلّم الطالب؟' : 'Why Learn With Dhad'}
                  </p>
                  <h2 className="font-display-editorial text-3xl sm:text-4xl font-bold text-abc-charcoal leading-tight">
                    {isAr
                      ? 'تجربة عربية متكاملة تجمع المتعة بالنتائج الحقيقية'
                      : 'Built for meaningful progress, culture, and flexibility.'}
                  </h2>
                </div>

                <div className="grid sm:grid-cols-2 gap-x-7 gap-y-8">
                  {keyBenefits.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title} className="space-y-2.5">
                        <div className="w-11 h-11 rounded-xl bg-white border border-abc-sage-border text-abc-green-deep flex items-center justify-center shadow-[0_2px_8px_rgba(44,80,38,0.05)]">
                          <Icon className="w-5 h-5" strokeWidth={1.85} />
                        </div>
                        <h3 className="font-semibold text-base text-abc-charcoal leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-sm text-abc-muted leading-relaxed">{item.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.1} className="lg:col-span-6 grid sm:grid-cols-2 gap-5 items-stretch">
                <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[300px] rounded-2xl overflow-hidden bg-gradient-to-br from-abc-sage-mist to-abc-olive-soft shadow-[0_16px_38px_rgba(44,80,38,0.12)]">
                  <img
                    src={ACADEMY_IMAGES.liveTutoringPhoto}
                    alt={
                      isAr
                        ? 'طالبة تبتسم أثناء حصة عربية مباشرة عبر الإنترنت'
                        : 'Smiling student enjoying a live 1:1 online Arabic tutoring session'
                    }
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="relative aspect-[4/3] sm:aspect-auto sm:min-h-[300px] rounded-2xl overflow-hidden bg-gradient-to-br from-abc-olive-soft to-abc-sage-mist shadow-[0_16px_38px_rgba(44,80,38,0.12)]">
                  <img
                    src={ACADEMY_IMAGES.cultureCalligraphy}
                    alt={
                      isAr
                        ? 'أدوات الخط العربي التقليدي مع دفتر كتابة وفرع زيتون وكوب شاي بالنعناع'
                        : 'Arabic calligraphy reed pen, open notebook, olive branch, and mint tea on a sunlit desk'
                    }
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </EditorialReveal>
            </div>
          </div>
        </section>

        {/* 6. Three-Step Journey ("Start a Fun Journey Today") */}
        <section id="journey" className="bg-white border-b border-abc-sage-border/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 space-y-12">
            <EditorialReveal className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-sm font-semibold text-abc-green-deep">
                {isAr ? 'خطوات بسيطة للانطلاقة' : 'How It Works'}
              </p>
              <h2 className="font-display-editorial text-3xl sm:text-4xl font-bold text-abc-charcoal">
                {isAr ? 'ابدأ رحلة ممتعة في العربية اليوم' : 'Start a Fun Journey Today'}
              </h2>
            </EditorialReveal>

            <div className="grid md:grid-cols-3 gap-8 lg:gap-10">
              {enrollmentSteps.map((step, idx) => (
                <EditorialReveal
                  key={step.num}
                  delay={idx * 0.08}
                  className="text-center space-y-4 px-3"
                >
                  <div className="mx-auto w-14 h-14 rounded-full bg-abc-green-deep text-white font-mono text-lg font-bold flex items-center justify-center tabular-nums shadow-[0_10px_24px_rgba(61,110,53,0.22)]">
                    {step.num}
                  </div>
                  <h3 className="font-display-editorial text-xl font-bold text-abc-charcoal">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-abc-muted leading-relaxed max-w-xs mx-auto">
                    {step.desc}
                  </p>
                </EditorialReveal>
              ))}
            </div>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={isAuthenticated ? onOpenPortal : triggerSignUp}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-abc-gold hover:bg-abc-gold-bright text-abc-charcoal font-bold text-base shadow-[0_10px_24px_rgba(230,190,41,0.3)] transition-all duration-200 cursor-pointer whitespace-nowrap min-h-[48px]"
              >
                <span>
                  {isAuthenticated
                    ? t.openPortal
                    : isAr
                    ? 'سجّل الآن وجرّب مجاناً'
                    : 'Enroll Today'}
                </span>
                <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>
        </section>

        {/* 7. FAQ Accordion */}
        <section id="faq" className="bg-abc-sage-mist">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 space-y-10">
            <EditorialReveal className="text-center space-y-3">
              <p className="text-sm font-semibold text-abc-green-deep">
                {isAr ? 'لديك استفسار؟' : 'Common Questions'}
              </p>
              <h2 className="font-display-editorial text-3xl sm:text-4xl font-bold text-abc-charcoal">
                {t.faqTitle}
              </h2>
            </EditorialReveal>

            <div className="divide-y divide-abc-sage-border border-y border-abc-sage-border bg-white rounded-2xl px-6 sm:px-8 shadow-[0_8px_24px_rgba(44,80,38,0.04)]">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className="py-5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-start cursor-pointer py-0.5 group"
                    >
                      <span className="font-semibold text-sm sm:text-base text-abc-charcoal group-hover:text-abc-green-deep transition-colors leading-snug">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-abc-muted shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-abc-green-deep' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: DHAD_EASE }}
                          className="overflow-hidden"
                        >
                          <p className="pt-3 text-sm text-abc-muted leading-relaxed pe-6">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setVerifyModalOpen(true)}
                className="text-sm font-semibold text-abc-green-deep hover:text-abc-green-dark underline underline-offset-4 cursor-pointer"
              >
                {isAr ? 'التحقق من شهادة صادرة من الأكاديمية' : 'Verify an issued certificate'}
              </button>
            </div>
          </div>
        </section>

        {/* 8. Calm Botanical Sage Footer */}
        <footer className="bg-abc-footer text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
            <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <AcademyLogoMark size={30} />
                  <span className="font-display-editorial text-xl font-bold text-white">
                    {t.brandName}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-sm">
                  {isAr
                    ? 'أكاديمية ضَاد لتعليم اللغة العربية الفصحى لجميع الأعمار عبر حصص فردية مباشرة ومناهج واضحة.'
                    : 'Dhad Academy brings Modern Standard Arabic to life for children and adults through live 1:1 lessons.'}
                </p>
                <a
                  href="mailto:abumahdi.harazi@gmail.com"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-white hover:text-abc-gold-bright transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0 text-abc-gold-bright" />
                  <span dir="ltr">abumahdi.harazi@gmail.com</span>
                </a>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <div className="text-xs font-semibold text-abc-gold-bright">
                  {isAr ? 'الأكاديمية' : 'Academy'}
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-white/85">
                  {navLinks.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="hover:text-white transition-colors">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-3 space-y-3">
                <div className="text-xs font-semibold text-abc-gold-bright">
                  {isAr ? 'السياسات والتحقق' : 'Policies & Trust'}
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-white/85">
                  <li>
                    <button
                      type="button"
                      onClick={() => setPolicyModal('privacy')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {t.footerPrivacy}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setPolicyModal('safety')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {t.footerChildSafety}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setPolicyModal('terms')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {t.footerTerms}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setVerifyModalOpen(true)}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {t.navVerify}
                    </button>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <div className="text-xs font-semibold text-abc-gold-bright">
                  {isAr ? 'اللغة' : 'Language'}
                </div>
                <div className="flex flex-col items-start gap-2.5">
                  <LanguageToggle className="!bg-white/15 !border-white/30 !text-white hover:!bg-white/25" />
                  <PWAInstallButton variant="footer" />
                  <div className="flex items-center gap-1.5 text-xs text-white/80">
                    <Globe2 className="w-3.5 h-3.5 shrink-0" />
                    <span>English / العربية</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/20 flex flex-wrap items-center justify-between gap-3 text-xs text-white/80">
              <span>{t.footerRights}</span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="inline-flex items-center gap-1.5 font-medium text-white hover:text-abc-gold-bright transition-colors cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>{isAr ? 'العودة للأعلى' : 'Back to top'}</span>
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
          <div className="space-y-3 text-sm text-abc-muted leading-relaxed">
            {policyModal === 'privacy' && (
              <p>
                {isAr
                  ? 'يتم عزل عناوين البريد الإلكتروني وبيانات الحسابات ضمن قواعد أمان قاعدة البيانات بحيث لا يطلع عليها سوى صاحب الحساب أو الإدارة المخولة.'
                  : 'Account email addresses and learning profiles are strictly isolated in database security rules so only the account owner or an authorized administrator can view them.'}
              </p>
            )}
            {policyModal === 'safety' && (
              <p>
                {isAr
                  ? 'ترتبط ملفات الأطفال بحساب ولي الأمر بموافقة صريحة، وتُخفى كافة خيارات الدفع والفواتير تماماً عن واجهة الطفل.'
                  : 'Child learner profiles require a linked parent account with explicit consent status. Financial checkout, order history, and account role controls are completely hidden inside the child workspace.'}
              </p>
            )}
            {policyModal === 'terms' && (
              <p>
                {isAr
                  ? 'يتم منح الوصول للدورات عبر صلاحيات رسمية مرتبطة بالطلبات المؤكدة لضمان وضوح الاشتراكات وسهولة الإدارة.'
                  : 'Course access is issued through explicit entitlements tied to verified orders for transparent enrollment and billing management.'}
              </p>
            )}
          </div>
        </Modal>

        {verifyModal}
        {previewModal}

        {/* Floating Back-to-Top Button */}
        <AnimatePresence>
          {showScrollTop && !mobileMenuOpen && !previewLesson && !policyModal && !verifyModalOpen && (
            <motion.button
              type="button"
              onClick={scrollToTop}
              initial={{ opacity: 0, scale: 0.85, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 12 }}
              transition={{ duration: 0.2, ease: DHAD_EASE }}
              aria-label={isAr ? 'العودة إلى أعلى الصفحة' : 'Back to top'}
              className="fixed bottom-6 end-5 lg:end-7 z-40 w-11 h-11 rounded-full bg-abc-green-deep hover:bg-abc-green-dark text-white shadow-[0_12px_28px_rgba(44,80,38,0.28)] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
