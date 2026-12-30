import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { InterfaceLanguage } from '@/src/types/academy';

const en = {
  brandName: 'Arabic Best Class',
  brandSubtitle: 'Learn, Speak, Achieve! · Online Arabic Academy',
  navPrograms: 'Programs',
  navMethodology: 'Methodology',
  navTeachers: 'Teachers',
  navPricing: 'Pricing',
  navVerify: 'Verify',
  signIn: 'Sign In',
  signOut: 'Sign Out',
  openPortal: 'Open Portal',
  startPlacement: 'Start Placement Test',
  explorePrograms: 'Explore Programs',
  heroKicker: 'CEFR Pre-A1 to C2 · Friendly Arabic for Kids & Adults',
  heroTitle: 'Arabic made effortless, joyful, and clear for young learners.',
  heroBody:
    'A warm, structured online academy helping children fall in love with Modern Standard Arabic through interactive stories, playful listening drills, and caring live teachers — with full parent visibility.',
  trustCefr: 'CEFR-Aligned MSA',
  trustAges: 'Kids & Adults Tracks',
  trustLive: '1-to-1 & Group Live',
  trustSafe: 'Parent-Linked Safety',
  programsTitle: 'Two Focused Paths in Modern Standard Arabic',
  programsLead:
    'Every learner begins with placement and follows a structured, version-locked curriculum designed for steady reading, listening, speaking, and writing growth.',
  kidsTrackTag: 'Ages 6–14 · Parent-Linked',
  kidsTrackTitle: 'MSA Foundations for Kids',
  kidsTrackDesc:
    'Warm, visual Arabic literacy with larger interactive activities, encouraging milestones, and a dedicated parent oversight portal with consent controls.',
  adultsTrackTag: 'Ages 15+ · Goal-Driven',
  adultsTrackTitle: 'MSA Mastery for Adults',
  adultsTrackDesc:
    'Disciplined Modern Standard Arabic from alphabet mastery to news reading, academic fluency, and confident professional communication.',
  howTitle: 'How the Academy Works',
  howStep1Title: 'Place & Personalize',
  howStep1Desc: 'Take the diagnostic placement test to identify your starting CEFR level and learning goals.',
  howStep2Title: 'Learn & Practice',
  howStep2Desc: 'Study structured Arabic passages with English explanations, transliteration, audio cues, and interactive exercises.',
  howStep3Title: 'Meet Certified Teachers',
  howStep3Desc: 'Book academy-assigned 1-to-1 or small group sessions in your local timezone with post-lesson reports.',
  howStep4Title: 'Measure & Certify',
  howStep4Desc: 'Complete assessments, receive teacher feedback on assignments, and earn publicly verifiable certificates.',
  classroomTitle: 'A Calm Virtual Classroom Built for Focus',
  classroomDesc:
    'Teachers review lesson objectives, mark attendance, collaborate on shared Arabic notes and a live whiteboard, and publish structured post-lesson reports visible to parents and academic supervisors.',
  classroomSandboxNote: 'Live video classrooms run right inside the platform with synced Arabic whiteboard, chat, and session notes.',
  teachersTitle: 'Academy-Assigned Certified Educators',
  teachersLead: 'Every teacher is vetted for Modern Standard Arabic instruction and English-medium explanation clarity.',
  pricingTitle: 'Clear Plans & Full Programs',
  pricingLead:
    'Access is granted through explicit Entitlements only after verified payment confirmation. Sandbox Checkout is active for evaluation — no real charges are made.',
  verifyTitle: 'Verify a Certificate',
  verifyLead: 'Enter an official verification code (try GAA-2026-A1-001 after seeding) to confirm authenticity.',
  verifyButton: 'Verify Code',
  faqTitle: 'Frequently Asked Questions',
  footerRights: 'Arabic Best Class Academy — Learn, Speak, Achieve!',
  footerPrivacy: 'Privacy & Data Policy',
  footerChildSafety: 'Child Safety Controls',
  footerTerms: 'Terms of Enrollment',
  sandboxNotice: 'Built-in live classrooms with video, chat & synced whiteboard · Payments & email run in Sandbox Mode until connected.',
  loading: 'Loading...',
  save: 'Save Changes',
  cancel: 'Cancel',
  submit: 'Submit',
  back: 'Back',
  close: 'Close',
  dashboard: 'Overview',
  courses: 'My Curriculum',
  liveClasses: 'Live Classes',
  assignments: 'Assignments',
  progress: 'Progress',
  billing: 'Plans & Orders',
  certificates: 'Certificates',
  notifications: 'Notifications',
  support: 'Support',
  continueLearning: 'Continue Learning',
  freePreview: 'Free Preview',
  initializeCatalog: 'Initialize MSA Catalog',
};

const ar: typeof en = {
  brandName: 'Arabic Best Class',
  brandSubtitle: 'تعلّم، تحدّث، أنجز! · أكاديمية تعليم العربية',
  navPrograms: 'البرامج',
  navMethodology: 'المنهجية',
  navTeachers: 'المعلمون',
  navPricing: 'الخطط',
  navVerify: 'التحقق',
  signIn: 'تسجيل الدخول',
  signOut: 'تسجيل الخروج',
  openPortal: 'دخول البوابة',
  startPlacement: 'ابدأ اختبار تحديد المستوى',
  explorePrograms: 'استكشف البرامج',
  heroKicker: 'Pre-A1 إلى C2 · تعلّم ممتع وسهل للأطفال والبالغين',
  heroTitle: 'العربية الفصحى بكل سهولة ومرح، بدءاً من أطفالنا.',
  heroBody:
    'منصة رقمية دافئة ومنظمة تساعد الأطفال على حب لغة الضاد وتعلمها بسهولة عبر قصص تفاعلية وتدريبات صوتية ممتعة ومعلمين معتمدين — مع متابعة كاملة وآمنة لولي الأمر.',
  trustCefr: 'فصحى متوافقة مع CEFR',
  trustAges: 'مسارات للأطفال والبالغين',
  trustLive: 'حصص فردية وجماعية',
  trustSafe: 'حماية مرتبطة بولي الأمر',
  programsTitle: 'مساران مركّزان في اللغة العربية الفصحى الحديثة',
  programsLead:
    'يبدأ كل طالب بتحديد مستواه ثم يتبع منهجاً منظماً بإصدار ثابت لضمان تقدم متوازن في القراءة والاستماع والمحادثة والكتابة.',
  kidsTrackTag: '٦–١٤ سنة · بإشراف ولي الأمر',
  kidsTrackTitle: 'أساسيات الفصحى للأطفال',
  kidsTrackDesc:
    'تأسيس بصري دافئ للغة العربية بأنشطة تفاعلية واضحة، ومراحل مشجعة، وبوابة مستقلة لولي الأمر لمتابعة التقدم والموافقات.',
  adultsTrackTag: '١٥+ سنة · موجه بالأهداف',
  adultsTrackTitle: 'إتقان الفصحى للبالغين',
  adultsTrackDesc:
    'منهج منضبط للعربية الفصحى الحديثة من الحروف والقراءة إلى فهم الأخبار والتواصل الأكاديمي والمهني بثقة.',
  howTitle: 'كيف تعمل الأكاديمية',
  howStep1Title: 'تحديد المستوى والتخصيص',
  howStep1Desc: 'أجرِ اختبار تحديد المستوى لاكتشاف مستواك الابتدائي وفق الإطار الأوروبي وتحديد أهدافك.',
  howStep2Title: 'التعلم والتدريب',
  howStep2Desc: 'ادرس نصوصاً عربية منظمة مع شرح باللغة الإنجليزية ونطق صوتي وتدريبات تفاعلية.',
  howStep3Title: 'لقاء معلمين معتمدين',
  howStep3Desc: 'احجز حصصاً فردية أو جماعية صغيرة بتوقيتك المحلي مع تقارير واضحة بعد كل حصة.',
  howStep4Title: 'القياس والشهادات',
  howStep4Desc: 'أكمل التقييمات واحصل على ملاحظات المعلم وشهادات رسمية قابلة للتحقق العام.',
  classroomTitle: 'فصل افتراضي هادئ مصمم للتركيز',
  classroomDesc:
    'يستعرض المعلم أهداف الدرس ويسجل الحضور ويستخدم ملاحظات عربية مشتركة ولوحة كتابة تفاعلية، ثم يصدر تقريراً بعد الحصة لولي الأمر والمشرف.',
  classroomSandboxNote: 'تعمل الفصول المباشرة داخل المنصة مباشرةً مع فيديو وصوت وسبورة تفاعلية متزامنة ودردشة فورية.',
  teachersTitle: 'معلمون معتمدون تُعيّنهم الأكاديمية',
  teachersLead: 'يتم اعتماد كل معلم بناءً على إتقان تدريس الفصحى الحديثة ووضوح الشرح باللغة الإنجليزية.',
  pricingTitle: 'خطط واضحة وبرامج متكاملة',
  pricingLead:
    'تُمنح الصلاحيات عبر سجل استحقاقات مستقل بعد تأكيد الدفع فقط. بوابة الدفع الحالية تجريبية ولا تُخصم أي مبالغ حقيقية.',
  verifyTitle: 'التحقق من شهادة',
  verifyLead: 'أدخل رمز التحقق الرسمي (جرّب GAA-2026-A1-001 بعد تهيئة البيانات) للتأكد من صحة الشهادة.',
  verifyButton: 'تحقق من الرمز',
  faqTitle: 'الأسئلة الشائعة',
  footerRights: 'أكاديمية Arabic Best Class — تعلّم، تحدّث، أنجز!',
  footerPrivacy: 'سياسة الخصوصية والبيانات',
  footerChildSafety: 'ضوابط حماية الأطفال',
  footerTerms: 'شروط التسجيل',
  sandboxNotice: 'الحصص المباشرة مدمجة داخل المنصة (فيديو وسبورة متزامنة) · الدفع والبريد في الوضع التجريبي لحين الربط.',
  loading: 'جارٍ التحميل...',
  save: 'حفظ التغييرات',
  cancel: 'إلغاء',
  submit: 'إرسال',
  back: 'رجوع',
  close: 'إغلاق',
  dashboard: 'نظرة عامة',
  courses: 'منهجي الدراسي',
  liveClasses: 'الحصص المباشرة',
  assignments: 'الواجبات',
  progress: 'التقدم',
  billing: 'الخطط والطلبات',
  certificates: 'الشهادات',
  notifications: 'الإشعارات',
  support: 'الدعم',
  continueLearning: 'متابعة التعلم',
  freePreview: 'معاينة مجانية',
  initializeCatalog: 'تهيئة مناهج الفصحى',
};

export type TranslationDict = typeof en;

interface I18nContextValue {
  lang: InterfaceLanguage;
  dir: 'ltr' | 'rtl';
  t: TranslationDict;
  setLang: (next: InterfaceLanguage) => void;
  toggleLang: () => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<InterfaceLanguage>(() => {
    try {
      const saved = localStorage.getItem('gaa_lang');
      return saved === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem('gaa_lang', lang);
    } catch {
      // ignore storage quota
    }
  }, [lang, dir]);

  const setLang = (next: InterfaceLanguage) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));

  return (
    <I18nContext.Provider
      value={{
        lang,
        dir,
        t: lang === 'ar' ? ar : en,
        setLang,
        toggleLang,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
