import { useMemo, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  FileText,
  Globe2,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Lock,
  Printer,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Wallet,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { ACADEMY_IMAGES } from '@/src/data/seedCatalog';
import { AcademyLogoMark, Button, LanguageToggle } from '@/src/components/ui/AcademyUI';
import { DhadMascot } from '@/src/components/ui/DhadMascot';

interface PlatformGuidePageProps {
  isAuthenticated: boolean;
  isAdmin?: boolean;
  onBackHome: () => void;
  onOpenPortal: () => void;
  onOpenAdmin?: () => void;
  onStartPlacement: () => void;
}

interface GuideFeatureItem {
  title: string;
  detail: string;
}

interface GuideChapter {
  id: string;
  number: string;
  category: string;
  title: string;
  subtitle: string;
  summary: string;
  image: string;
  imageAlt: string;
  secondaryImage?: string;
  secondaryCaption?: string;
  icon: ReactNode;
  accentColor: 'emerald' | 'navy' | 'gold' | 'sky';
  highlights: GuideFeatureItem[];
  clientOutcome: string;
  workflowSteps: string[];
}

function ResilientGuideImage({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[16/10]',
}: {
  src: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="overflow-hidden rounded-2xl border border-academy-border bg-academy-surface shadow-[var(--shadow-card)]">
      <div className={`relative w-full ${aspectClass} bg-academy-surface-muted overflow-hidden`}>
        {!failed ? (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center gaa-geo-pattern">
            <AcademyLogoMark size={42} />
            <span className="text-xs font-medium text-academy-muted">{alt}</span>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="px-4 py-2.5 text-xs text-academy-subtle bg-academy-surface border-t border-academy-border flex items-center justify-between gap-3">
          <span>{caption}</span>
          <span className="font-mono tabular-nums text-[11px] text-academy-emerald">DHAD ACADEMY</span>
        </figcaption>
      )}
    </figure>
  );
}

export function PlatformGuidePage({
  isAuthenticated,
  isAdmin = false,
  onBackHome,
  onOpenPortal,
  onOpenAdmin,
  onStartPlacement,
}: PlatformGuidePageProps) {
  const { lang } = useI18n();
  const isAr = lang === 'ar';
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  const chapters: GuideChapter[] = useMemo(() => {
    if (isAr) {
      return [
        {
          id: 'ch-discovery',
          number: '01',
          category: 'الواجهة العامة والاختبار',
          title: 'استكشاف الأكاديمية واختبار تحديد المستوى الذكي',
          subtitle: 'انطباع أول احترافي ثنائي اللغة يحوّل الزائر إلى متعلم مسجّل في دقائق',
          summary:
            'تستقبل المنصة الزوار بواجهة عربية وإنجليزية متكاملة (RTL / LTR) تعرض البرامج التعليمية حسب الفئة العمرية، مع حديقة حروف تفاعلية ودروس تجريبية ناطقة، واختبار تحديد مستوى يوجّه كل متعلم للمسار المناسب وفق الإطار الأوروبي CEFR.',
          image: ACADEMY_IMAGES.hero,
          imageAlt: 'الواجهة الرئيسية لمنصة ضاد التعليمية',
          secondaryImage: ACADEMY_IMAGES.previewGreetings,
          secondaryCaption: 'معاينة درس تفاعلي مجاني مع النطق الصوتي والشرح',
          icon: <Globe2 className="w-5 h-5" />,
          accentColor: 'emerald',
          highlights: [
            {
              title: 'برامج مصنفة للأطفال والبالغين',
              detail: 'فلترة فورية بين مسار الأطفال (٦–١٤ سنة) ومسار البالغين عبر مستويات Pre-A1 حتى C2.',
            },
            {
              title: 'ساحة الحروف والدروس المجانية',
              detail: 'تجربة حية لنطق الحروف العربية صوتياً وتتبّع رسمها قبل إنشاء أي حساب.',
            },
            {
              title: 'التحقق العام من الشهادات',
              detail: 'محرك تحقق فوري برمز الشهادة (مثل GAA-2026-A1-001) لعرض موثوقية الأكاديمية.',
            },
            {
              title: 'اختبار المستوى والتوجيه التلقائي',
              detail: 'يحفظ محاولة الزائر أو الطالب ويحسب المستوى المقترح ثم يوجّهه لإعداد خطته الدراسية.',
            },
          ],
          clientOutcome:
            'يمنح العميل واجهة تسويقية جاهزة تجذب الأسر والمتعلمين العالميين وتقيس مستواهم مجاناً قبل الاشتراك.',
          workflowSteps: ['زيارة الواجهة العامة', 'تجربة الحروف والدروس المجانية', 'اجتياز اختبار تحديد المستوى', 'التسجيل بحساب جوجل الموثق'],
        },
        {
          id: 'ch-student',
          number: '02',
          category: 'بوابة الطالب',
          title: 'استوديو التعلم التفاعلي وبوابة الطالب',
          subtitle: 'بيئة دراسية منظمة تجمع النصوص المشكولة، الصوت، التمارين، والواجبات في مكان واحد',
          summary:
            'بعد تسجيل الدخول، يحصل الطالب على لوحة متكاملة تضم مقرراته، الدروس التفاعلية متعددة الأنشطة، تمارين تتبّع الحروف باليد، تسليم الواجبات مع مرفقات، وسجل التقدّم والشهادات.',
          image: ACADEMY_IMAGES.atelier,
          imageAlt: 'بيئة التعلم التفاعلية في بوابة الطالب',
          secondaryImage: ACADEMY_IMAGES.studyBanner,
          secondaryCaption: 'متابعة التقدم اليومي وقائمة الدروس والمفردات المنطوقة',
          icon: <BookOpen className="w-5 h-5" />,
          accentColor: 'navy',
          highlights: [
            {
              title: 'دروس غنية ومتعددة الأنماط',
              detail: 'نص عربي مشكول، نسخ صوتي (Transliteration)، شرح إنجليزي واضح، وبطاقات مفردات ناطقة بالصوت.',
            },
            {
              title: '٦ أنماط لأنشطة التقييم التفاعلية',
              detail: 'الاختيار من متعدد، ترتيب الكلمات، المطابقة، ملء الفراغ، الفهم القرائي، والتدريب الكتابي ورسم الحروف.',
            },
            {
              title: 'تسليم الواجبات والمرفقات',
              detail: 'يرفع الطالب حلوله والملفات الداعمة مباشرة ليصححها المعلم ويضيف درجاته وملاحظاته.',
            },
            {
              title: 'الإشعارات وتذاكر الدعم المباشر',
              detail: 'تنبيهات لحصص الطالب ونتائج التصحيح، مع قناة دعم فني وتواصل سريعة داخل البوابة.',
            },
          ],
          clientOutcome:
            'تجعل الطالب يتفاعل مع العربية عملياً قراءةً وكتابةً واستماعاً دون الحاجة لأدوات خارجية متفرقة.',
          workflowSteps: ['فتح المقرر والدرس', 'الاستماع للنص والمفردات', 'حل الأنشطة ورسم الحرف', 'تسليم الواجب ومتابعة الشهادة'],
        },
        {
          id: 'ch-parent-live',
          number: '03',
          category: 'الأطفال وولي الأمر',
          title: 'بوابة ولي الأمر والفصول المباشرة وحماية الطفل',
          subtitle: 'رقابة أسرية مطمئنة تفصل الطفل عن الفوترة وتعرض الحضور وتقارير المعلم لحظياً',
          summary:
            'صُممت المنصة بعناية لتناسب العائلات: يمتلك ولي الأمر بوابة مستقلة لربط ملفات أطفاله، ضبط صلاحيات الخصوصية والموافقة، متابعة تقارير الحضور وملاحظات المعلم، وحجز الحصص المباشرة عبر غرف الفيديو المدمجة.',
          image: ACADEMY_IMAGES.kids,
          imageAlt: 'مسار تعلم الأطفال الآمن ومتابعة ولي الأمر',
          secondaryImage: ACADEMY_IMAGES.classroom,
          secondaryCaption: 'فصول فيديو مباشرة مدمجة (Jitsi) للحصص الفردية والجماعية',
          icon: <Video className="w-5 h-5" />,
          accentColor: 'gold',
          highlights: [
            {
              title: 'غرف فصول مباشرة مدمجة (Jitsi)',
              detail: 'حجز حصص فردية 1-to-1 أو جماعية بمزامنة المناطق الزمنية والدخول للغرفة من داخل المنصة.',
            },
            {
              title: 'إدارة ملفات الأبناء وصلاحياتهم',
              detail: 'إخفاء أقسام الدفع والفواتير تماماً عن حساب الطفل، مع تحكم ولي الأمر بالموافقة والخصوصية.',
            },
            {
              title: 'تقارير الحضور وتوصيات المعلم',
              detail: 'اطلاع فوري على حالة الحضور (حاضر / غائب / متأخر) وملخص الدرس وتوصية المعلم للأسرة.',
            },
            {
              title: 'إدارة اشتراكات الأبناء من بوابة الأسرة',
              detail: 'يدفع ولي الأمر ويدير الباقات والفواتير نيابةً عن الطفل بأمان وشفافية تامة.',
            },
          ],
          clientOutcome:
            'تمنح أولياء الأمور ثقة كاملة في بيئة الطفل الرقمية وتُظهر قيمة الاشتراك من خلال تقارير الحصص المستمرة.',
          workflowSteps: ['ربط ملف الطفل', 'ضبط الموافقة والصلاحيات', 'حجز الحصص المباشرة', 'متابعة تقارير المعلم والفواتير'],
        },
        {
          id: 'ch-teacher',
          number: '04',
          category: 'بوابة المعلم',
          title: 'بوابة المعلم وإدارة الحصص والتصحيح',
          subtitle: 'مساحة عمل مركّزة للمعلم لقيادة الصف المباشر، رصد الحضور، وتصحيح الواجبات',
          summary:
            'يحصل كل معلم على جدول واضح لحصصه القادمة، ورابط تشغيل الغرفة الصفية المباشرة بضغطة زر، وأدوات لرصد الحضور وكتابة ملخص الحصة لولي الأمر، بالإضافة إلى إنشاء الواجبات وتقييم تسليمات الطلاب.',
          image: ACADEMY_IMAGES.leadTeacher,
          imageAlt: 'بوابة المعلم لمتابعة الطلاب والحصص المباشرة',
          secondaryImage: ACADEMY_IMAGES.kidsTeacher,
          secondaryCaption: 'متابعة قائمة الطلاب المكلّفين ورفع التقارير الأكاديمية',
          icon: <GraduationCap className="w-5 h-5" />,
          accentColor: 'emerald',
          highlights: [
            {
              title: 'جدول الحصص وتشغيل الفصل المباشر',
              detail: 'استعراض كافة الجلسات الفردية والجماعية المجدولة والدخول الفوري للفصل الافتراضي.',
            },
            {
              title: 'رصد الحضور وملخص الدرس',
              detail: 'تحديث حالة الطالب وتدوين ملخص ما تم إنجازه وتوصيات المراجعة لتصل لولي الأمر مباشرة.',
            },
            {
              title: 'إدارة الواجبات والتصحيح بالدرجات',
              detail: 'إنشاء مهام جديدة للمقرر ومراجعة مرفقات الطلاب ورصد الدرجة والتغذية الراجعة.',
            },
            {
              title: 'قائمة الطلاب والمستويات',
              detail: 'متابعة الطلاب المسندين للمعلم ومستواهم الحالي في الإطار الأوروبي لضبط وتيرة التدريس.',
            },
          ],
          clientOutcome:
            'تقلل العبء الإداري على المعلمين وتضمن جودة تعليمية موحدة وتوثيقاً مستمراً لكل حصة.',
          workflowSteps: ['مراجعة جدول اليوم', 'فتح غرفة الحصة المباشرة', 'تسجيل الحضور والملخص', 'تصحيح واجبات الطلاب'],
        },
        {
          id: 'ch-finance',
          number: '05',
          category: 'المالية والاشتراكات',
          title: 'الإدارة المالية وبوابات الدفع وتفعيل الباقات',
          subtitle: 'دورة مالية مرنة تدعم الدفع الإلكتروني والتحويل البنكي وكوبونات الخصم والفواتير المؤتمتة',
          summary:
            'تجمع المنصة بين مرونة الدفع للعميل والرقابة المالية الدقيقة للإدارة: باقات متدرجة وكوبونات خصم، ربط جاهز ببوابة Stripe للدفع بالبطاقة، دعم التحويل البنكي والمحافظ الإلكترونية برفع الإيصال، وتفعيل تلقائي أو معتمد للصلاحيات.',
          image: ACADEMY_IMAGES.heritageArch,
          imageAlt: 'النظام المالي والباقات والاشتراكات في منصة ضاد',
          icon: <Wallet className="w-5 h-5" />,
          accentColor: 'navy',
          highlights: [
            {
              title: '٤ باقات مرنة + نظام كوبونات خصم',
              detail: 'التعلم الذاتي، الإرشاد الاحترافي، الحصص الفردية، والمستوى الكامل، مع خصومات مثل WELCOME10 وFAMILY15.',
            },
            {
              title: 'طرق دفع متعددة ومُعدّة مسبقاً',
              detail: 'بوابة Stripe الإلكترونية، والتحويل البنكي/المحفظة مع رفع صورة الإيصال، ووضع Sandbox للاختبار الآمن.',
            },
            {
              title: 'إدارة الطلبات والاستحقاقات (Entitlements)',
              detail: 'مراجعة الطلبات المعلّقة أو إيصالات التحويل واعتمادها لتفعيل صلاحية المقررات أو الحصص المباشرة فوراً.',
            },
            {
              title: 'رسائل تأكيد وإيصالات بريدية مؤتمتة',
              detail: 'إرسال تأكيدات التسجيل وإيصالات الدفع عبر واجهة البريد الخادمة Resend فور إتمام التحقق.',
            },
          ],
          clientOutcome:
            'تمنح صاحب الأكاديمية تحكماً مالياً كاملاً دون فقدان العملاء الذين يفضلون التحويل البنكي المحلي أو البطاقة البنكية.',
          workflowSteps: ['اختيار الباقة والكوبون', 'الدفع بالبطاقة أو رفع إيصال التحويل', 'اعتماد الطلب في بوابة المالية', 'تفعيل صلاحيات الوصول وإرسال الإيصال'],
        },
        {
          id: 'ch-admin',
          number: '06',
          category: 'الإدارة والمناهج',
          title: 'لوحة الإدارة العليا وإدارة المحتوى والصلاحيات',
          subtitle: 'غرفة عمليات مركزية للتحكم في المناهج، المستخدمين، الشهادات، التذاكر، وسجل التدقيق',
          summary:
            'لا يحتاج مالك المنصة لأي تدخل برمجي لتطوير الأكاديمية؛ فمن خلال لوحة الإدارة يمكن إنشاء وتعديل البرامج والمقررات والدروس والمعلمين والباقات، وإصدار الشهادات الموثقة، وإدارة أدوار الموظفين ومعاينة جميع البوابات الخمس مباشرة.',
          image: ACADEMY_IMAGES.adults,
          imageAlt: 'لوحة الإدارة العليا وإدارة المناهج والعمليات',
          secondaryImage: ACADEMY_IMAGES.celebrate,
          secondaryCaption: 'إصدار شهادات إتمام المستوى القابلة للتحقق العام الفوري',
          icon: <LayoutDashboard className="w-5 h-5" />,
          accentColor: 'gold',
          highlights: [
            {
              title: 'نظام إدارة مناهج متكامل (CMS)',
              detail: 'إضافة وتعديل ونشر البرامج والمقررات والدروس والأنشطة وملفات المعلمين وآراء الأسر مباشرة.',
            },
            {
              title: 'حوكمة الأدوار وطلبات التوظيف (RBAC)',
              detail: 'تعيين ١٠ أدوار دقيقة (مدير عام، مدير أكاديمي، مشرف، محتوى، مالية، دعم، معلم، ولي أمر، طالب).',
            },
            {
              title: 'إصدار الشهادات وتذاكر الدعم وسجل التدقيق',
              detail: 'إصدار أو سحب الشهادات برقم تحقق، الرد على تذاكر الدعم، ومراجعة سجل Audit Logs لكل إجراء حساس.',
            },
            {
              title: 'مبدّل البوابات الفوري وتهيئة المنهج',
              detail: 'معاينة بوابات الطالب وولي الأمر والمعلم والمالية بضغطة واحدة، مع زر تهيئة المنهج القياسي.',
            },
          ],
          clientOutcome:
            'تُحوّل المنصة إلى أصل تجاري قابل للتوسع يديره مالك الأكاديمية وفريقه بكل استقلالية ومرونة.',
          workflowSteps: ['إدارة البرامج والدروس', 'مراجعة طلبات المعلمين والأدوار', 'متابعة المؤشرات والتذاكر', 'إصدار الشهادات ومراجعة سجل التدقيق'],
        },
        {
          id: 'ch-security',
          number: '07',
          category: 'الأمان والهيكلة',
          title: 'الأمان الصفري والخصوصية وتطبيق الويب (PWA)',
          subtitle: 'حماية بيانات الأطفال والأسر بقواعد أمان صارمة مع إمكانية التثبيت كتطبيق على الجوال',
          summary:
            'تعتمد البنية التحتية على تسجيل دخول موثق عبر Firebase Auth وقواعد Firestore Rules تمنع أي وصول غير مصرح به وتفصل البيانات الشخصية الحساسة عن الواجهة العامة، مع دعم التثبيت كتطبيق PWA ومؤشر ذكي للاتصال.',
          image: ACADEMY_IMAGES.previewReading,
          imageAlt: 'بنية الأمان والخصوصية وعمل المنصة كتطبيق PWA',
          icon: <ShieldCheck className="w-5 h-5" />,
          accentColor: 'emerald',
          highlights: [
            {
              title: 'قواعد أمان صارمة (Zero-Trust Rules)',
              detail: 'التحقق من الهوية والدور على مستوى الخادم وقاعدة البيانات لكل عملية قراءة أو كتابة أو اعتماد مالي.',
            },
            {
              title: 'عزل البيانات الشخصية الحساسة (PII)',
              detail: 'فصل بيانات المعلمين العامة (public_teachers) عن حسابات التوظيف، وقصر ملفات الأبناء على ولي الأمر والمعلم المختص.',
            },
            {
              title: 'تطبيق ويب تقدمي قابل للتثبيت (PWA)',
              detail: 'أيقونة وتثبيت مباشر على الهواتف وأجهزة الكمبيوتر مع تنبيه ذكي عند انقطاع الإنترنت.',
            },
            {
              title: 'خادم API آمن للعمليات الحساسة',
              detail: 'إبقاء مفاتيح Stripe وResend والتحقق من المدفوعات داخل بيئة الخادم فقط بعيداً عن المتصفح.',
            },
          ],
          clientOutcome:
            'تحمي سمعة الأكاديمية وخصوصية الأسر وتتوافق مع أعلى معايير أمان المنصات التعليمية الحديثة.',
          workflowSteps: ['تسجيل الدخول الموثق', 'فحص الصلاحية والدور', 'تشفير ومعالجة المدفوعات خادماً', 'تثبيت التطبيق عبر PWA'],
        },
        {
          id: 'ch-launch',
          number: '08',
          category: 'الإطلاق والاستضافة',
          title: 'مصفوفة الأدوار وخيارات الإطلاق على الدومين الرسمي',
          subtitle: 'جاهزية تشغيل كاملة للنشر السحابي السريع وربط نطاق العميل الرسمي (مثل Bluehost أو Vercel)',
          summary:
            'تم إعداد المشروع تقنياً ليعمل بكفاءة في بيئات الإنتاج الحديثة، سواء بالنشر المباشر على Vercel لاحتواء الواجهة مع مسارات الخادم (/api)، أو بربط نطاق العميل المسجل على Bluehost أو Hostinger عبر إعدادات DNS ليظهر الموقع باسمه الرسمي.',
          image: ACADEMY_IMAGES.previewKids,
          imageAlt: 'جاهزية الإطلاق والنشر على النطاق الرسمي للمنصة',
          icon: <Building2 className="w-5 h-5" />,
          accentColor: 'sky',
          highlights: [
            {
              title: 'دعم النشر المتكامل على Vercel',
              detail: 'ملف vercel.json ودوال الخادم api/[...path].ts جاهزة لتشغيل الواجهة والمدفوعات والبريد معاً.',
            },
            {
              title: 'ربط نطاق العميل (Bluehost / Hostinger)',
              detail: 'إمكانية ربط الدومين الرسمي للعميل بسهولة عبر سجلات A / CNAME مع شهادة أمان SSL مجانية.',
            },
            {
              title: 'بيئة موحدة لقاعدة البيانات والأمان',
              detail: 'تخزين سحابي متزامن لحظياً في Cloud Firestore مع تحديث مباشر لقواعد الحماية.',
            },
            {
              title: 'نسخة ثنائية اللغة قابلة للتسليم والطباعة',
              detail: 'هذا الدليل نفسه مصمم ليكون مرجعاً مصوراً يمكن حفظه كملف PDF ومشاركته مع فريق العمل والعملاء.',
            },
          ],
          clientOutcome:
            'انتقال سلس من مرحلة التطوير إلى الإطلاق التجاري باسم الأكاديمية الخاص ودون تكاليف خوادم معقدة.',
          workflowSteps: ['مزامنة الكود عبر GitHub', 'النشر على Vercel وضبط المتغيرات', 'توجيه DNS من Bluehost للدومين', 'تفعيل النطاق الرسمي وإطلاق الأكاديمية'],
        },
      ];
    }

    return [
      {
        id: 'ch-discovery',
        number: '01',
        category: 'Discovery & Placement',
        title: 'Public Showcase & Smart CEFR Placement',
        subtitle: 'A bilingual editorial storefront that turns first-time visitors into guided learners in minutes',
        summary:
          'Dhad greets visitors in full Arabic (RTL) and English (LTR) with age-tailored programs, an interactive Arabic letter playground, voice-enabled preview lessons, and a smart placement check calibrated to CEFR standards.',
        image: ACADEMY_IMAGES.hero,
        imageAlt: 'Dhad Academy public showcase hero and learning pathways',
        secondaryImage: ACADEMY_IMAGES.previewGreetings,
        secondaryCaption: 'Voice-enabled free preview lesson with Arabic speech synthesis',
        icon: <Globe2 className="w-5 h-5" />,
        accentColor: 'emerald',
        highlights: [
          {
            title: 'Kids & Adult CEFR Tracks',
            detail: 'Filter seamlessly between Kids Foundations (ages 6–14) and Adult Mastery from Pre-A1 to C2.',
          },
          {
            title: 'Interactive Letter Playground & Previews',
            detail: 'Let visitors hear vowelized Arabic audio and explore sample lessons before registering.',
          },
          {
            title: 'Public Certificate Verification',
            detail: 'Instant credential lookup (e.g., GAA-2026-A1-001) showcasing institutional trust.',
          },
          {
            title: 'Smart Placement & Onboarding Routing',
            detail: 'Saves quiz attempts, computes CEFR recommendations, and routes into tailored setup.',
          },
        ],
        clientOutcome:
          'Delivers a high-trust storefront that demonstrates pedagogy upfront and qualifies every prospective learner.',
        workflowSteps: ['Explore Public Showcase', 'Try Free Audio Lessons', 'Complete Placement Check', 'Sign In & Configure Plan'],
      },
      {
        id: 'ch-student',
        number: '02',
        category: 'Student Portal',
        title: 'Interactive Learning Studio & Student Portal',
        subtitle: 'Structured Arabic script, native audio, multi-modal drills, and homework in one calm space',
        summary:
          'Learners access enrolled courses, vowelized reading passages with transliteration and English breakdowns, spoken vocabulary flashcards, 6 interactive activity types including canvas letter tracing, homework uploads, and earned certificates.',
        image: ACADEMY_IMAGES.atelier,
        imageAlt: 'Interactive Student Learning Studio inside Dhad Academy',
        secondaryImage: ACADEMY_IMAGES.studyBanner,
        secondaryCaption: 'Structured lesson progress tracking and interactive vocabulary cards',
        icon: <BookOpen className="w-5 h-5" />,
        accentColor: 'navy',
        highlights: [
          {
            title: 'Multi-Layer Arabic Lessons',
            detail: 'Vowelized passages, transliteration, English explanations, and spoken flashcards with TTS.',
          },
          {
            title: '6 Interactive Activity Engines',
            detail: 'Multiple choice, word order, matching, fill-in-the-blank, reading comprehension, writing, and tracing.',
          },
          {
            title: 'Homework Submissions & Media Attachments',
            detail: 'Students upload homework files directly and receive graded teacher feedback in-portal.',
          },
          {
            title: 'Notifications & Integrated Support',
            detail: 'Session alerts, grading updates, and direct support ticketing inside the student workspace.',
          },
        ],
        clientOutcome:
          'Turns passive study into active reading, listening, and handwriting mastery without fragmented tools.',
        workflowSteps: ['Open Enrolled Course', 'Listen & Practice Vocabulary', 'Complete Drills & Tracing', 'Submit Homework & Earn Badges'],
      },
      {
        id: 'ch-parent-live',
        number: '03',
        category: 'Live Rooms & Family',
        title: 'Parent Oversight Portal, Child Safety & Live Classrooms',
        subtitle: 'Calm family governance separating kids from billing while syncing attendance and live video',
        summary:
          'Parents link child accounts, control explicit privacy and consent flags, monitor live attendance and teacher session summaries, book 1-to-1 or group Jitsi classes, and manage family subscriptions safely.',
        image: ACADEMY_IMAGES.kids,
        imageAlt: 'Safe children Arabic learning track and parent oversight',
        secondaryImage: ACADEMY_IMAGES.classroom,
        secondaryCaption: 'Built-in Jitsi live video classrooms for private and group cohorts',
        icon: <Video className="w-5 h-5" />,
        accentColor: 'gold',
        highlights: [
          {
            title: 'Embedded Jitsi Live Classrooms',
            detail: 'Timezone-aware booking for 1-to-1 tutoring and small groups with instant in-app room launch.',
          },
          {
            title: 'Child Safety & Billing Isolation',
            detail: 'Children see an uncluttered, safe learning studio while parents retain full billing and account control.',
          },
          {
            title: 'Attendance & Teacher Lesson Reports',
            detail: 'Real-time visibility into attendance status, session notes, and educator recommendations.',
          },
          {
            title: 'Centralized Family Billing',
            detail: 'Parents approve plans, upload transfer receipts, and manage active child enrollments effortlessly.',
          },
        ],
        clientOutcome:
          'Gives parents complete peace of mind and transparent proof of academic progress after every class.',
        workflowSteps: ['Link Child Profile', 'Configure Guardian Consent', 'Schedule Live Classes', 'Review Teacher Notes & Billing'],
      },
      {
        id: 'ch-teacher',
        number: '04',
        category: 'Educator Portal',
        title: 'Educator Workspace, Scheduling & Academic Grading',
        subtitle: 'Everything an Arabic teacher needs to teach live, log attendance, and mentor learners',
        summary:
          'Educators view upcoming sessions, launch Jitsi classrooms with one click, record attendance alongside parent-facing lesson summaries, create assignments, and grade student submissions with structured feedback.',
        image: ACADEMY_IMAGES.leadTeacher,
        imageAlt: 'Dhad Educator Portal for live classes and student grading',
        secondaryImage: ACADEMY_IMAGES.kidsTeacher,
        secondaryCaption: 'Student roster monitoring and structured grading feedback',
        icon: <GraduationCap className="w-5 h-5" />,
        accentColor: 'emerald',
        highlights: [
          {
            title: 'Live Schedule & One-Click Room Launch',
            detail: 'Chronological view of private and group sessions with direct classroom entry.',
          },
          {
            title: 'Attendance & Session Reports',
            detail: 'Mark present, absent, or late status and publish concise lesson summaries for families.',
          },
          {
            title: 'Assignment Authoring & Grading',
            detail: 'Create course tasks, review uploaded student attachments, and publish numeric grades and comments.',
          },
          {
            title: 'Assigned Cohort Tracking',
            detail: 'Monitor assigned learners, CEFR levels, and individual learning goals in one tab.',
          },
        ],
        clientOutcome:
          'Eliminates admin busywork for teachers while standardizing session quality across the academy.',
        workflowSteps: ['Check Daily Schedule', 'Launch Live Classroom', 'Log Attendance & Notes', 'Grade Homework Submissions'],
      },
      {
        id: 'ch-finance',
        number: '05',
        category: 'Finance & Billing',
        title: 'Finance Portal, Payment Gateways & Entitlements',
        subtitle: 'Flexible monetization supporting Stripe cards, bank transfers, coupons, and automated receipts',
        summary:
          'Dhad supports 4 structured subscription plans, promo codes, online card checkout via Stripe, manual bank/wallet transfer verification with receipt uploads, active entitlement management, and Resend email confirmations.',
        image: ACADEMY_IMAGES.heritageArch,
        imageAlt: 'Finance operations, payment gateways, and subscription management',
        icon: <Wallet className="w-5 h-5" />,
        accentColor: 'navy',
        highlights: [
          {
            title: '4 Plans & Promo Coupon Engine',
            detail: 'Self-Paced, Guided Pro, Private 1-to-1, and Complete Level tiers with discount codes like WELCOME10.',
          },
          {
            title: 'Stripe, Bank Transfer & Sandbox Modes',
            detail: 'Accept global cards online, verify local transfer receipts manually, or test flows safely in Sandbox.',
          },
          {
            title: 'Order Lifecycle & Access Entitlements',
            detail: 'Approve orders to activate specific access scopes (self-paced, guided, private live, full program).',
          },
          {
            title: 'Server-Verified Payment & Email Receipts',
            detail: 'Protected server endpoints verify payment sessions and dispatch styled receipts via Resend.',
          },
        ],
        clientOutcome:
          'Maximizes enrollment conversion across global card payers and regional bank-transfer families alike.',
        workflowSteps: ['Select Plan & Apply Coupon', 'Pay Online or Upload Receipt', 'Finance Approves Order', 'Entitlements & Email Activated'],
      },
      {
        id: 'ch-admin',
        number: '06',
        category: 'Admin Console',
        title: 'Admin Operations Console, CMS & Role Governance',
        subtitle: 'Full autonomy to manage curricula, staff roles, certificates, support tickets, and audit logs',
        summary:
          'Academy leadership manages programs, courses, lessons, teachers, plans, and testimonials without code edits—while overseeing 10 RBAC roles, staff requests, verifiable certificates, audit trails, and an instant 5-portal switcher.',
        image: ACADEMY_IMAGES.adults,
        imageAlt: 'Admin Console managing curricula, users, and operations',
        secondaryImage: ACADEMY_IMAGES.celebrate,
        secondaryCaption: 'Certificate issuance and instant multi-portal inspection',
        icon: <LayoutDashboard className="w-5 h-5" />,
        accentColor: 'gold',
        highlights: [
          {
            title: 'Full Curriculum & Catalog CMS',
            detail: 'Create, edit, publish, and organize programs, courses, lessons, educators, plans, and testimonials.',
          },
          {
            title: '10-Role RBAC & Staff Approvals',
            detail: 'Manage user roles and approve educator or operational role requests cleanly.',
          },
          {
            title: 'Certificates, Support Desk & Audit Logs',
            detail: 'Issue or revoke verifiable certificates, resolve tickets, and review immutable audit logs.',
          },
          {
            title: 'Live Portal Switcher & Starter Catalog Seed',
            detail: 'Preview Student, Parent, Teacher, Finance, and Admin portals live with one click.',
          },
        ],
        clientOutcome:
          'Gives the academy owner complete operational independence to scale courses, faculty, and governance.',
        workflowSteps: ['Publish Programs & Lessons', 'Assign Staff Roles', 'Resolve Tickets & Audit Logs', 'Issue Certificates & Preview Portals'],
      },
      {
        id: 'ch-security',
        number: '07',
        category: 'Security & PWA',
        title: 'Zero-Trust Security, Privacy Isolation & Offline PWA',
        subtitle: 'Strict server and Firestore protection paired with an installable mobile-ready app shell',
        summary:
          'Built on verified Google authentication, zero-trust Firestore rules isolating sensitive PII from public reads, server-side API protection for secrets, and installable PWA support with offline detection.',
        image: ACADEMY_IMAGES.previewReading,
        imageAlt: 'Zero-trust data protection and installable Progressive Web App',
        icon: <ShieldCheck className="w-5 h-5" />,
        accentColor: 'emerald',
        highlights: [
          {
            title: 'Zero-Trust Firestore Security Rules',
            detail: 'Every document write, enrollment, grade, and financial approval is validated by role and ownership.',
          },
          {
            title: 'Strict PII & Child Isolation',
            detail: 'Public teacher cards are decoupled from private faculty data; child data stays restricted to guardians.',
          },
          {
            title: 'Installable Progressive Web App (PWA)',
            detail: 'Install prompts on desktop and mobile plus clear offline status indicators.',
          },
          {
            title: 'Protected Server API Layer',
            detail: 'Stripe keys, Resend tokens, and payment verification remain strictly server-side.',
          },
        ],
        clientOutcome:
          'Protects student privacy and institutional trust while delivering an app-like experience on every device.',
        workflowSteps: ['Verified Google Auth', 'Enforced Firestore Rules', 'Server-Side API Validation', 'Installable PWA Experience'],
      },
      {
        id: 'ch-launch',
        number: '08',
        category: 'Launch & Hosting',
        title: 'Role Comparison & Production Launch Architecture',
        subtitle: 'Production-ready for Vercel full-stack hosting and custom domains such as Bluehost or Hostinger',
        summary:
          'The codebase ships with Vercel serverless API wiring (api/[...path].ts + vercel.json) alongside Cloud Firestore, allowing instant GitHub-to-Vercel deployment and simple DNS mapping from any domain registrar including Bluehost.',
        image: ACADEMY_IMAGES.previewKids,
        imageAlt: 'Production launch architecture and custom domain readiness',
        icon: <Building2 className="w-5 h-5" />,
        accentColor: 'sky',
        highlights: [
          {
            title: 'Vercel Full-Stack Serverless Ready',
            detail: 'Preconfigured vercel.json and serverless catch-all handler serve both the React SPA and /api routes.',
          },
          {
            title: 'Bluehost & Custom Domain Integration',
            detail: 'Keep the client domain on Bluehost or Hostinger and point DNS records directly for automatic SSL.',
          },
          {
            title: 'Managed Cloud Persistence',
            detail: 'Live Cloud Firestore synchronization with deployed rules ensures reliable multi-device state.',
          },
          {
            title: 'Print & PDF Exportable Client Handbook',
            detail: 'This guide includes built-in print formatting so stakeholders can archive or share a clean PDF copy.',
          },
        ],
        clientOutcome:
          'Ensures a predictable, low-maintenance launch onto the client’s own branded domain.',
        workflowSteps: ['Sync via GitHub', 'Deploy to Vercel + Env Vars', 'Point Domain DNS on Bluehost', 'Launch Live Branded Academy'],
      },
    ];
  }, [isAr]);

  const visibleChapters = useMemo(() => {
    if (activeFilter === 'all') return chapters;
    return chapters.filter((ch) => ch.id === activeFilter);
  }, [chapters, activeFilter]);

  const roleMatrix = useMemo(() => {
    if (isAr) {
      return [
        {
          role: 'الطالب (Student)',
          focus: 'التعلم اليومي والتفاعل',
          tools: 'الدروس المشكولة · النطق الصوتي · تتبع الحروف · الحصص المباشرة · الواجبات · الشهادات',
          security: 'وصول لدروسه وواجباته فقط، مع إخفاء الفوترة تلقائياً لحسابات الأطفال',
        },
        {
          role: 'ولي الأمر (Parent)',
          focus: 'الإشراف الأسري والفوترة',
          tools: 'ربط الأبناء · صلاحيات الموافقة · تقارير الحضور · ملخصات المعلم · دفع الاشتراكات',
          security: 'تحكم كامل بملفات أبنائه دون الاطلاع على بيانات الأسر الأخرى',
        },
        {
          role: 'المعلم (Teacher)',
          focus: 'التدريس المباشر والتقييم',
          tools: 'جدول الحصص · غرف Jitsi المباشرة · رصد الحضور · تقارير الحصة · تصحيح الواجبات',
          security: 'يرى فقط الطلاب والحصص المسندة إليه وملفات مقرراته',
        },
        {
          role: 'المالية (Finance)',
          focus: 'الإيرادات والاشتراكات',
          tools: 'الطلبات والفواتير · مراجعة التحويلات · تفعيل الصلاحيات · إعداد Stripe · الكوبونات',
          security: 'معالجة موثقة للطلبات وإيصالات الدفع عبر الخادم المحمي',
        },
        {
          role: 'الإدارة (Admin / Academic)',
          focus: 'التشغيل الكامل والحوكمة',
          tools: 'إدارة المناهج · المعلمون · الأدوار · الشهادات · التذاكر · سجل التدقيق · مبدل البوابات',
          security: 'صلاحيات عليا مع تسجيل كل تغيير إداري في سجل Audit Logs',
        },
      ];
    }
    return [
      {
        role: 'Student',
        focus: 'Daily Arabic Learning',
        tools: 'Vowelized Lessons · TTS Audio · Letter Tracing · Live Jitsi Rooms · Homework · Certificates',
        security: 'Scoped strictly to own courses & tasks; billing hidden automatically for child accounts',
      },
      {
        role: 'Parent',
        focus: 'Family Oversight & Billing',
        tools: 'Child Linking · Consent Toggles · Attendance Logs · Educator Summaries · Subscriptions',
        security: 'Full visibility over linked children only, isolated from unrelated families',
      },
      {
        role: 'Teacher',
        focus: 'Live Instruction & Grading',
        tools: 'Session Schedule · Jitsi Video Launch · Attendance · Lesson Reports · Assignment Grading',
        security: 'Restricted to assigned learners, booked sessions, and submitted coursework',
      },
      {
        role: 'Finance',
        focus: 'Revenue & Entitlements',
        tools: 'Order Pipeline · Bank Receipt Verification · Access Entitlements · Gateway Settings · Coupons',
        security: 'Server-verified Stripe/Resend workflows with protected financial controls',
      },
      {
        role: 'Admin & Academic',
        focus: 'Platform CMS & Governance',
        tools: 'Curriculum CMS · Faculty · 10 RBAC Roles · Certificates · Support · Audit Logs · Portal Switcher',
        security: 'Administrative privileges backed by immutable audit trail logging',
      },
    ];
  }, [isAr]);

  const ecosystemNodes = useMemo(
    () =>
      isAr
        ? [
            { id: 'ch-discovery', num: '01', label: 'الزائر والاختبار', sub: 'الموقع واختبار المستوى', x: 60, y: 40 },
            { id: 'ch-student', num: '02', label: 'بوابة الطالب', sub: 'الدروس والتمارين والواجبات', x: 320, y: 40 },
            { id: 'ch-parent-live', num: '03', label: 'ولي الأمر والفصل', sub: 'حماية الطفل وغرف Jitsi', x: 580, y: 40 },
            { id: 'ch-teacher', num: '04', label: 'بوابة المعلم', sub: 'الحضور والتصحيح والتقارير', x: 580, y: 185 },
            { id: 'ch-finance', num: '05', label: 'المالية والدفع', sub: 'Stripe والتحويل والباقات', x: 320, y: 185 },
            { id: 'ch-admin', num: '06', label: 'لوحة الإدارة', sub: 'المناهج والأدوار والتدقيق', x: 60, y: 185 },
          ]
        : [
            { id: 'ch-discovery', num: '01', label: 'Discovery & Quiz', sub: 'Showcase & CEFR Check', x: 60, y: 40 },
            { id: 'ch-student', num: '02', label: 'Student Portal', sub: 'Lessons, Drills & Tracing', x: 320, y: 40 },
            { id: 'ch-parent-live', num: '03', label: 'Parent & Live Room', sub: 'Child Safety & Jitsi Video', x: 580, y: 40 },
            { id: 'ch-teacher', num: '04', label: 'Educator Portal', sub: 'Classes, Reports & Grading', x: 580, y: 185 },
            { id: 'ch-finance', num: '05', label: 'Finance & Billing', sub: 'Stripe, Bank & Coupons', x: 320, y: 185 },
            { id: 'ch-admin', num: '06', label: 'Admin Console', sub: 'CMS, RBAC & Audit Logs', x: 60, y: 185 },
          ],
    [isAr]
  );

  const jumpToChapter = (id: string) => {
    setActiveFilter('all');
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  return (
    <div id="guide-top" className="min-h-screen bg-academy-canvas text-academy-ink">
      {/* Clean Single-Row Guide Header (hidden on print) */}
      <header className="sticky top-0 z-40 bg-academy-canvas/92 backdrop-blur-md border-b border-academy-border print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-academy-navy hover:text-academy-emerald transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BackIcon className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'العودة للموقع' : 'Back to Site'}</span>
            </button>
            <span className="hidden sm:inline text-academy-border-strong">/</span>
            <div className="hidden sm:flex items-center gap-2 min-w-0">
              <AcademyLogoMark size={26} />
              <span className="font-display-editorial font-bold text-base text-academy-navy truncate">
                {isAr ? 'ضَاد · الدليل المصور' : 'Dhad · Platform Guide'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageToggle />
            {isAuthenticated && (
              <Button
                size="sm"
                variant="outline"
                onClick={isAdmin && onOpenAdmin ? onOpenAdmin : onOpenPortal}
                className="hidden md:inline-flex whitespace-nowrap shrink-0"
              >
                <span>{isAr ? 'فتح البوابة' : 'Open Portal'}</span>
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => window.print()}
              className="bg-academy-emerald hover:bg-academy-emerald-hover text-white whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'طباعة / حفظ كـ PDF' : 'Print / Save PDF'}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Editorial Cover Hero */}
      <section className="relative overflow-hidden border-b border-academy-border bg-academy-surface">
        <div className="absolute inset-0 gaa-geo-pattern opacity-60 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-academy-emerald">
                <AcademyLogoMark size={24} />
                <span>{isAr ? 'الدليل التعريفي المصور للعميل' : 'Illustrated Client Walkthrough'}</span>
                <span className="text-academy-subtle">·</span>
                <span className="font-mono tabular-nums text-academy-subtle">
                  {isAr ? 'إصدار متكامل ٢٠٢٦' : '2026 Complete Edition'}
                </span>
              </div>

              <h1 className="font-display-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-academy-navy leading-tight">
                {isAr
                  ? 'كل بوابة وكل ميزة في منصة ضَاد… مشروحة بالصورة والخطوات'
                  : 'Every Portal, Workflow & Capability inside Dhad — Illustrated'}
              </h1>

              <p className="text-base sm:text-lg text-academy-muted leading-relaxed max-w-2xl">
                {isAr
                  ? 'مرجع بصري شامل صُمّم ليمنح العميل وفريقه فهماً واضحاً وسريعاً لكيفية عمل الأكاديمية: من واجهة الزائر واختبار المستوى، مروراً ببوابات الطالب وولي الأمر والمعلم، وصولاً إلى المالية والإدارة والأمان والإطلاق الرسمي.'
                  : 'A visual executive manual designed for clients and academy stakeholders—explaining how Dhad operates end to end from visitor placement and interactive study to family safety, educator grading, payment gateways, and cloud launch.'}
              </p>

              {/* Typographic Metrics Strip (zero pill enclosures) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-academy-border">
                <div>
                  <div className="text-2xl font-mono tabular-nums font-bold text-academy-navy">05</div>
                  <div className="text-xs text-academy-subtle mt-0.5">
                    {isAr ? 'بوابات تشغيل مستقلة' : 'Dedicated Role Portals'}
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-mono tabular-nums font-bold text-academy-emerald">Pre-A1–C2</div>
                  <div className="text-xs text-academy-subtle mt-0.5">
                    {isAr ? 'تدرج الإطار الأوروبي' : 'CEFR Progression'}
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-mono tabular-nums font-bold text-academy-navy">10</div>
                  <div className="text-xs text-academy-subtle mt-0.5">
                    {isAr ? 'أدوار وصلاحيات RBAC' : 'Granular RBAC Roles'}
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-mono tabular-nums font-bold text-academy-gold">AR / EN</div>
                  <div className="text-xs text-academy-subtle mt-0.5">
                    {isAr ? 'واجهة ثنائية + PDF' : 'Bilingual + Print PDF'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 print:hidden">
                <Button
                  onClick={() => window.print()}
                  className="bg-academy-navy hover:bg-academy-emerald text-white"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>{isAr ? 'حفظ نسخة PDF للعميل' : 'Save Client PDF Copy'}</span>
                </Button>
                <Button variant="outline" onClick={onStartPlacement}>
                  <Sparkles className="w-4 h-4 shrink-0 text-academy-emerald" />
                  <span>{isAr ? 'جرّب اختبار المستوى مباشرة' : 'Try Placement Check Live'}</span>
                </Button>
              </div>
            </div>

            {/* Layered Visual Collage */}
            <div className="lg:col-span-5 space-y-4">
              <div className="relative">
                <ResilientGuideImage
                  src={ACADEMY_IMAGES.hero}
                  alt={isAr ? 'منصة ضاد لتعليم العربية' : 'Dhad Arabic Academy Experience'}
                  caption={
                    isAr
                      ? 'تجربة تعليمية تجمع أصالة العربية بسهولة الواجهة الحديثة'
                      : 'Modern Standard Arabic mastery tailored for families & adults'
                  }
                  aspectClass="aspect-[4/3]"
                />
                <div className="hidden sm:flex items-center gap-3 mt-4 p-3.5 rounded-2xl border border-academy-border bg-academy-canvas shadow-[var(--shadow-soft)]">
                  <DhadMascot size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-academy-navy">
                      {isAr ? 'رفيق التعلم الذكي · دليل خطوة بخطوة' : 'Friendly Guide · Step-by-Step Overview'}
                    </div>
                    <div className="text-xs text-academy-subtle truncate">
                      {isAr
                        ? 'اضغط على أي محطة في الخريطة أدناه للانتقال الفوري لشرحها المصور'
                        : 'Select any node in the ecosystem diagram below to inspect its workflow'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Architecture & Ecosystem Map */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 dhad-print-avoid">
        <div className="rounded-3xl border border-academy-border bg-academy-surface p-6 sm:p-8 shadow-[var(--shadow-soft)] space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-academy-border pb-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-academy-emerald">
                {isAr ? 'الخريطة المعمارية التفاعلية' : 'INTERACTIVE ECOSYSTEM BLUEPRINT'}
              </div>
              <h2 className="font-display-editorial text-2xl sm:text-3xl font-bold text-academy-navy">
                {isAr ? 'كيف تترابط أجزاء المنصة معاً؟' : 'How Every Part of Dhad Connects'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-academy-subtle max-w-md">
              {isAr
                ? 'رحلة متكاملة تبدأ من استكشاف الزائر وتنتهي بالإدارة المالية والتحقق السحابي الآمن.'
                : 'A unified loop connecting discovery, study, live teaching, billing, and governance.'}
            </p>
          </div>

          {/* Interactive SVG Flow Map */}
          <div className="overflow-x-auto pb-2">
            <svg
              viewBox="0 0 840 310"
              className="w-full min-w-[680px] h-auto select-none"
              role="img"
              aria-label={
                isAr ? 'مخطط ترابط بوابات منصة ضاد' : 'Dhad Platform Portals Connectivity Diagram'
              }
            >
              <defs>
                <marker
                  id="dhadArrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#138572" />
                </marker>
              </defs>

              {/* Connecting lines between top & bottom workflows */}
              <path
                d="M 260 82 L 315 82"
                stroke="#138572"
                strokeWidth="2"
                strokeDasharray="5 4"
                markerEnd="url(#dhadArrow)"
              />
              <path
                d="M 520 82 L 575 82"
                stroke="#138572"
                strokeWidth="2"
                strokeDasharray="5 4"
                markerEnd="url(#dhadArrow)"
              />
              <path
                d="M 680 124 L 680 179"
                stroke="#E5A024"
                strokeWidth="2"
                markerEnd="url(#dhadArrow)"
              />
              <path
                d="M 575 227 L 525 227"
                stroke="#14243A"
                strokeWidth="2"
                strokeDasharray="5 4"
                markerEnd="url(#dhadArrow)"
              />
              <path
                d="M 315 227 L 265 227"
                stroke="#14243A"
                strokeWidth="2"
                strokeDasharray="5 4"
                markerEnd="url(#dhadArrow)"
              />
              <path
                d="M 160 180 L 160 128"
                stroke="#138572"
                strokeWidth="2"
                markerEnd="url(#dhadArrow)"
              />

              {/* Foundation Security & Launch Bar */}
              <rect
                x="60"
                y="268"
                width="720"
                height="32"
                rx="10"
                fill="#14243A"
              />
              <text
                x="420"
                y="289"
                textAnchor="middle"
                fill="#FFFCF5"
                fontSize="12"
                fontWeight="600"
              >
                {isAr
                  ? 'البنية التحتية المشتركة: Firebase Auth + Cloud Firestore Rules + خادم المدفوعات والبريد + تطبيق PWA'
                  : 'Shared Backbone: Firebase Auth · Zero-Trust Firestore Rules · Server Payment & Email API · PWA'}
              </text>

              {/* Clickable Portal Nodes */}
              {ecosystemNodes.map((node) => (
                <g
                  key={node.id}
                  onClick={() => jumpToChapter(node.id)}
                  className="cursor-pointer group"
                >
                  <rect
                    x={node.x}
                    y={node.y}
                    width="200"
                    height="82"
                    rx="14"
                    fill="#FFFCF5"
                    stroke="#D9D0BE"
                    strokeWidth="1.5"
                    className="group-hover:stroke-[#138572] transition-colors"
                  />
                  <text
                    x={node.x + 16}
                    y={node.y + 24}
                    fill="#138572"
                    fontSize="11"
                    fontWeight="700"
                  >
                    {node.num}
                  </text>
                  <text
                    x={node.x + 16}
                    y={node.y + 45}
                    fill="#14243A"
                    fontSize="14"
                    fontWeight="700"
                  >
                    {node.label}
                  </text>
                  <text
                    x={node.x + 16}
                    y={node.y + 65}
                    fill="#667385"
                    fontSize="11"
                  >
                    {node.sub}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </section>

      {/* Chapter Navigation & Filter Strip (hidden on print) */}
      <div className="sticky top-16 z-30 bg-academy-canvas/95 backdrop-blur-md border-y border-academy-border print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeFilter === 'all'
                ? 'bg-academy-navy text-white'
                : 'text-academy-muted hover:text-academy-navy hover:bg-academy-surface-muted'
            }`}
          >
            {isAr ? `جميع المحاور (${chapters.length})` : `All Chapters (${chapters.length})`}
          </button>
          {chapters.map((ch) => {
            const active = activeFilter === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveFilter(ch.id)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-academy-emerald text-white font-semibold'
                    : 'text-academy-muted hover:text-academy-navy hover:bg-academy-surface-muted'
                }`}
              >
                <span className="font-mono tabular-nums opacity-80">{ch.number}</span>
                <span>{ch.category}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Illustrated Chapters */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {visibleChapters.map((chapter, idx) => {
          const isEven = idx % 2 === 1;
          const toneClasses =
            chapter.accentColor === 'emerald'
              ? 'text-academy-emerald bg-academy-mint-soft'
              : chapter.accentColor === 'gold'
                ? 'text-academy-navy bg-academy-gold-soft'
                : chapter.accentColor === 'sky'
                  ? 'text-academy-navy bg-academy-sky-soft'
                  : 'text-academy-navy bg-academy-surface-muted';

          return (
            <article
              key={chapter.id}
              id={chapter.id}
              className="scroll-mt-32 rounded-3xl border border-academy-border bg-academy-surface p-6 sm:p-8 lg:p-10 shadow-[var(--shadow-soft)] dhad-print-avoid"
            >
              <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                {/* Text & Feature Breakdown Column */}
                <div className={`lg:col-span-7 space-y-6 ${isEven ? 'lg:order-2' : ''}`}>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${toneClasses}`}>
                      {chapter.icon}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-academy-emerald">
                      <span className="font-mono tabular-nums text-academy-navy">
                        {isAr ? `الفصل ${chapter.number}` : `CHAPTER ${chapter.number}`}
                      </span>
                      <span className="text-academy-subtle">·</span>
                      <span>{chapter.category}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-display-editorial text-2xl sm:text-3xl font-bold text-academy-navy leading-snug">
                      {chapter.title}
                    </h2>
                    <p className="text-sm sm:text-base font-medium text-academy-emerald">
                      {chapter.subtitle}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base text-academy-muted leading-relaxed">
                    {chapter.summary}
                  </p>

                  {/* Core Features Grid */}
                  <div className="grid sm:grid-cols-2 gap-3.5">
                    {chapter.highlights.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-2xl border border-academy-border bg-academy-canvas p-4 space-y-1.5"
                      >
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-academy-emerald shrink-0 mt-0.5" />
                          <h3 className="text-sm font-semibold text-academy-navy leading-snug">
                            {item.title}
                          </h3>
                        </div>
                        <p className="text-xs text-academy-subtle leading-relaxed ps-6">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Step-by-Step User Flow */}
                  <div className="pt-2 space-y-2">
                    <div className="text-xs font-semibold text-academy-navy">
                      {isAr ? 'مسار العمل العملي:' : 'Operational Flow:'}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {chapter.workflowSteps.map((step, stepIdx) => (
                        <div
                          key={step}
                          className="rounded-xl border border-academy-border bg-academy-surface-muted/70 px-3 py-2.5 text-xs"
                        >
                          <div className="font-mono tabular-nums text-[11px] font-bold text-academy-emerald">
                            0{stepIdx + 1}
                          </div>
                          <div className="font-medium text-academy-navy mt-0.5 leading-snug">
                            {step}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Client Value Box */}
                  <div className="rounded-2xl bg-academy-navy text-white px-5 py-4 flex items-start gap-3">
                    <Award className="w-5 h-5 text-academy-gold shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm leading-relaxed">
                      <span className="font-semibold text-academy-gold">
                        {isAr ? 'الفائدة المباشرة للعميل: ' : 'Value to Client: '}
                      </span>
                      <span className="text-white/90">{chapter.clientOutcome}</span>
                    </div>
                  </div>
                </div>

                {/* Illustrated Showcase Column */}
                <div className={`lg:col-span-5 space-y-4 ${isEven ? 'lg:order-1' : ''}`}>
                  <ResilientGuideImage
                    src={chapter.image}
                    alt={chapter.imageAlt}
                    caption={chapter.imageAlt}
                    aspectClass="aspect-[4/3]"
                  />

                  {chapter.secondaryImage && (
                    <ResilientGuideImage
                      src={chapter.secondaryImage}
                      alt={chapter.secondaryCaption || chapter.title}
                      caption={chapter.secondaryCaption}
                      aspectClass="aspect-[16/9]"
                    />
                  )}
                </div>
              </div>
            </article>
          );
        })}

        {/* Role & Capabilities Comparison Matrix */}
        <section className="rounded-3xl border border-academy-border bg-academy-surface p-6 sm:p-8 shadow-[var(--shadow-soft)] space-y-5 dhad-print-avoid">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-academy-border pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-academy-emerald">
                <Users className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'ملخص الصلاحيات والبوابات' : 'PORTAL & GOVERNANCE SUMMARY'}</span>
              </div>
              <h2 className="font-display-editorial text-2xl sm:text-3xl font-bold text-academy-navy">
                {isAr ? 'مصفوفة البوابات الخمس في لمحة' : 'The 5 Role Portals at a Glance'}
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-academy-subtle">
              <Lock className="w-3.5 h-3.5 text-academy-emerald shrink-0" />
              <span>
                {isAr
                  ? 'كل بوابة معزولة بقواعد أمان صارمة'
                  : 'Each portal is enforced by server & Firestore rules'}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-academy-border text-xs font-semibold text-academy-navy bg-academy-canvas">
                  <th className="py-3 px-4 text-start">{isAr ? 'البوابة / الدور' : 'Portal / Role'}</th>
                  <th className="py-3 px-4 text-start">{isAr ? 'الهدف الأساسي' : 'Primary Focus'}</th>
                  <th className="py-3 px-4 text-start">{isAr ? 'أبرز الأدوات والمميزات' : 'Core Tools & Capabilities'}</th>
                  <th className="py-3 px-4 text-start">{isAr ? 'نطاق الصلاحية والأمان' : 'Access Scope & Security'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-academy-border text-xs sm:text-sm">
                {roleMatrix.map((row) => (
                  <tr key={row.role} className="hover:bg-academy-canvas/70 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-academy-navy whitespace-nowrap">
                      {row.role}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-academy-emerald whitespace-nowrap">
                      {row.focus}
                    </td>
                    <td className="py-3.5 px-4 text-academy-muted leading-relaxed">{row.tools}</td>
                    <td className="py-3.5 px-4 text-academy-subtle leading-relaxed">{row.security}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bottom Client Handover Callout (hidden on print) */}
        <section className="rounded-3xl bg-academy-navy text-white p-7 sm:p-10 shadow-[var(--shadow-card)] print:hidden">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-academy-gold">
                <Layers className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'جاهز للمشاركة مع العميل' : 'CLIENT-READY DOCUMENTATION'}</span>
              </div>
              <h2 className="font-display-editorial text-2xl sm:text-3xl font-bold leading-snug">
                {isAr
                  ? 'احفظ الدليل كملف PDF أو انتقل لتجربة المنصة مباشرة'
                  : 'Export as a Branded PDF or Jump Into the Live Experience'}
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                {isAr
                  ? 'يمكنك طباعة هذا الدليل أو اختيار "حفظ كـ PDF" من نافذة الطباعة لإرساله فوراً عبر البريد الإلكتروني أو واتساب للعميل كملف تعريفي متكامل.'
                  : 'Click Print / Save PDF to generate a clean, presentation-ready document you can share directly with stakeholders or prospective academy partners.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button
                onClick={() => window.print()}
                className="bg-academy-gold hover:bg-academy-gold/90 text-academy-navy font-semibold"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'طباعة / حفظ كـ PDF' : 'Print / Save PDF'}</span>
              </Button>
              <Button
                variant="outline"
                onClick={onBackHome}
                className="border-white/25 text-white hover:bg-white/10"
              >
                <span>{isAr ? 'العودة للواجهة الرئيسية' : 'Return to Landing Page'}</span>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
