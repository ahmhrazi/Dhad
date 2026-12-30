import { useState } from 'react';
import { Briefcase, GraduationCap, ShieldCheck } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { createStudentProfile, updateUserOnboarding } from '@/src/services/academyService';
import { CEFR_LEVELS, type CefrLevel, type LearnerType, type UserAccount } from '@/src/types/academy';
import { AcademyLogoMark, Button, LanguageToggle, useToast } from '@/src/components/ui/AcademyUI';
import { Card, Input, Select, Textarea } from '@/src/components/ui/FormPrimitives';
import { DhadMascot } from '@/src/components/ui/DhadMascot';
import { StaffApplicationForm } from '@/src/components/roles/StaffApplicationForm';

interface OnboardingPageProps {
  account: UserAccount;
  initialLevel?: CefrLevel;
  onFinished: (nextPortal: 'student' | 'parent') => void;
}

export function OnboardingPage({ account, initialLevel, onFinished }: OnboardingPageProps) {
  const { lang, setLang } = useI18n();
  const { notify } = useToast();
  const [step, setStep] = useState(1);
  const [onboardingChoice, setOnboardingChoice] = useState<'child' | 'adult' | 'staff'>('child');
  const learnerType: LearnerType = onboardingChoice === 'staff' ? 'none' : onboardingChoice;
  const [displayName, setDisplayName] = useState(account.displayName || '');
  const [nativeLanguage, setNativeLanguage] = useState(account.nativeLanguage || 'English');
  const [timezone, setTimezone] = useState(
    account.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  );
  const [learningGoal, setLearningGoal] = useState(
    account.learningGoal || 'Read Modern Standard Arabic articles and hold clear formal conversations.'
  );
  const [currentLevel, setCurrentLevel] = useState<CefrLevel>(
    initialLevel || account.currentLevel || 'A1'
  );
  const [childName, setChildName] = useState('');
  const [parentConsent, setParentConsent] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (learnerType === 'child' && (!childName.trim() || !parentConsent)) {
      notify(
        lang === 'ar'
          ? 'يرجى إدخال اسم الطفل وتأكيد موافقة ولي الأمر.'
          : 'Please enter the child name and confirm parental consent.',
        'error'
      );
      return;
    }

    setSaving(true);
    try {
      await updateUserOnboarding(account.uid, {
        displayName: displayName.trim() || account.displayName,
        learnerType,
        interfaceLanguage: lang,
        nativeLanguage: nativeLanguage.trim() || 'English',
        timezone: timezone.trim() || 'UTC',
        learningGoal: learningGoal.trim() || 'MSA Fluency',
        currentLevel,
        onboardingCompleted: true,
        promoteToParent: onboardingChoice === 'child' && account.role === 'student',
      });

      if (learnerType === 'adult') {
        await createStudentProfile({
          id: `stu_${account.uid}`,
          userUid: account.uid,
          displayName: displayName.trim() || account.displayName,
          studentType: 'adult',
          currentLevel,
          programId: 'prog_msa_kids',
          timezone,
          nativeLanguage,
          learningGoal,
          consentStatus: 'not_required',
        });
        notify(
          lang === 'ar' ? 'تم إعداد ملفك التعليمي بنجاح.' : 'Your learner profile is ready.',
          'success'
        );
        onFinished('student');
      } else {
        await createStudentProfile({
          userUid: account.uid,
          parentUid: account.uid,
          displayName: childName.trim(),
          studentType: 'child',
          currentLevel,
          programId: 'prog_msa_kids',
          timezone,
          nativeLanguage,
          learningGoal: learningGoal.trim() || 'Foundational MSA literacy for kids',
          consentStatus: 'granted',
        });
        notify(
          lang === 'ar'
            ? 'تم إنشاء ملف الطفل وربطه ببوابة ولي الأمر.'
            : 'Child learner profile linked to your Parent Portal.',
          'success'
        );
        onFinished('parent');
      }
    } catch {
      notify('Could not complete onboarding. Please retry.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-academy-canvas flex flex-col">
      <header className="bg-academy-surface border-b border-academy-border">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <AcademyLogoMark size={24} />
            <span className="font-semibold text-sm text-academy-navy truncate">
              {lang === 'ar' ? 'إعداد خطتك التعليمية' : 'Academy Onboarding'}
            </span>
          </div>
          <LanguageToggle />
        </div>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-6">
        {/* Visual Stepper */}
        <div className="flex items-center gap-3 text-xs font-medium">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-academy-navy text-white flex items-center justify-center font-mono tabular-nums">
              1
            </span>
            <span className={step === 1 ? 'text-academy-navy' : 'text-academy-subtle'}>
              {lang === 'ar' ? 'نوع المتعلم' : 'Learner Type'}
            </span>
          </div>
          <div className="h-px flex-1 bg-academy-border-strong" />
          <div className="flex items-center gap-2">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center font-mono tabular-nums ${
                step === 2
                  ? 'bg-academy-emerald text-white'
                  : 'bg-academy-surface border border-academy-border text-academy-subtle'
              }`}
            >
              2
            </span>
            <span className={step === 2 ? 'text-academy-navy' : 'text-academy-subtle'}>
              {lang === 'ar' ? 'التفضيلات والمستوى' : 'Profile & Level'}
            </span>
          </div>
        </div>

        <Card padding="lg" className="shadow-[var(--shadow-soft)] space-y-6 animate-gaa-in">
          {step === 1 ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <DhadMascot size="lg" variant="wave" framed floating className="mx-auto sm:mx-0" />
                <div className="space-y-1 text-center sm:text-start">
                  <h1 className="text-2xl font-semibold text-academy-navy tracking-tight">
                    {lang === 'ar' ? 'مَن سيتعلم معنا في Arabic Best Class؟' : 'Who is learning with Arabic Best Class?'}
                  </h1>
                  <p className="text-sm text-academy-muted leading-relaxed">
                    {lang === 'ar'
                      ? 'يساعدنا ذلك على تجهيز بيئة آمنة وممتعة للأطفال أو مسار مناسب للبالغين.'
                      : 'We tailor a joyful, safe workspace for kids or a focused path for adults.'}
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3.5">
                <button
                  type="button"
                  onClick={() => setOnboardingChoice('child')}
                  className={`p-4 rounded-[14px] border text-start transition-all duration-150 cursor-pointer space-y-2 ${
                    onboardingChoice === 'child'
                      ? 'border-academy-emerald bg-academy-emerald/6 shadow-[var(--shadow-soft)]'
                      : 'border-academy-border bg-academy-canvas hover:border-academy-border-strong'
                  }`}
                >
                  <ShieldCheck
                    className={`w-5 h-5 ${
                      onboardingChoice === 'child' ? 'text-academy-emerald' : 'text-academy-subtle'
                    }`}
                  />
                  <div className="font-semibold text-academy-navy text-sm">
                    {lang === 'ar' ? 'ولي أمر يسجل طفلاً (٦–١٤)' : 'Parent Enrolling a Child'}
                  </div>
                  <div className="text-xs text-academy-muted leading-relaxed">
                    {lang === 'ar'
                      ? 'يتم تفعيل بوابة ولي الأمر تلقائياً مع حماية كاملة للطفل.'
                      : 'Automatically enables Parent Portal with child consent.'}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setOnboardingChoice('adult')}
                  className={`p-4 rounded-[14px] border text-start transition-all duration-150 cursor-pointer space-y-2 ${
                    onboardingChoice === 'adult'
                      ? 'border-academy-emerald bg-academy-emerald/6 shadow-[var(--shadow-soft)]'
                      : 'border-academy-border bg-academy-canvas hover:border-academy-border-strong'
                  }`}
                >
                  <GraduationCap
                    className={`w-5 h-5 ${
                      onboardingChoice === 'adult' ? 'text-academy-emerald' : 'text-academy-subtle'
                    }`}
                  />
                  <div className="font-semibold text-academy-navy text-sm">
                    {lang === 'ar' ? 'متعلم بالغ (١٥+ سنة)' : 'Adult Learner (15+)'}
                  </div>
                  <div className="text-xs text-academy-muted leading-relaxed">
                    {lang === 'ar'
                      ? 'منهج ذاتي وحصص مباشرة وإدارة اشتراكك.'
                      : 'Goal-driven MSA track with live booking & plans.'}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setOnboardingChoice('staff')}
                  className={`p-4 rounded-[14px] border text-start transition-all duration-150 cursor-pointer space-y-2 ${
                    onboardingChoice === 'staff'
                      ? 'border-academy-emerald bg-academy-emerald/6 shadow-[var(--shadow-soft)]'
                      : 'border-academy-border bg-academy-canvas hover:border-academy-border-strong'
                  }`}
                >
                  <Briefcase
                    className={`w-5 h-5 ${
                      onboardingChoice === 'staff' ? 'text-academy-emerald' : 'text-academy-subtle'
                    }`}
                  />
                  <div className="font-semibold text-academy-navy text-sm">
                    {lang === 'ar' ? 'معلم أو كادر إداري' : 'Teacher or Staff'}
                  </div>
                  <div className="text-xs text-academy-muted leading-relaxed">
                    {lang === 'ar'
                      ? 'قدّم طلب انضمام لتتم مراجعته وترقيتك من الإدارة.'
                      : 'Submit a join request for admin review & role approval.'}
                  </div>
                </button>
              </div>

              <div className="space-y-2 pt-1">
                <div className="text-xs font-medium text-academy-muted">
                  {lang === 'ar' ? 'لغة الواجهة المفضلة' : 'Preferred Interface Language'}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={lang === 'en' ? 'primary' : 'outline'}
                    onClick={() => setLang('en')}
                  >
                    English (LTR)
                  </Button>
                  <Button
                    size="sm"
                    variant={lang === 'ar' ? 'primary' : 'outline'}
                    onClick={() => setLang('ar')}
                  >
                    العربية (RTL)
                  </Button>
                </div>
              </div>

              <div className="pt-3 border-t border-academy-border flex justify-end">
                <Button onClick={() => setStep(2)}>
                  {lang === 'ar' ? 'التالي' : 'Continue'}
                </Button>
              </div>
            </div>
          ) : onboardingChoice === 'staff' ? (
            <div className="space-y-5">
              <div className="space-y-1">
                <h1 className="text-xl font-semibold text-academy-navy tracking-tight">
                  {lang === 'ar' ? 'طلب انضمام كمعلم أو كادر إداري' : 'Teacher & Staff Application'}
                </h1>
                <p className="text-xs text-academy-subtle">
                  {lang === 'ar'
                    ? 'بعد إرسال الطلب ستتمكن من متابعة حالته داخل تبويب الدعم لحين موافقة الإدارة.'
                    : 'After submitting, track your request status under the Support tab until approved.'}
                </p>
              </div>

              <StaffApplicationForm
                account={account}
                onSubmitted={async () => {
                  try {
                    await updateUserOnboarding(account.uid, {
                      displayName: displayName.trim() || account.displayName,
                      learnerType: 'none',
                      interfaceLanguage: lang,
                      nativeLanguage: nativeLanguage.trim() || 'English',
                      timezone: timezone.trim() || 'UTC',
                      learningGoal: 'Academy Team Applicant',
                      currentLevel,
                      onboardingCompleted: true,
                    });
                  } catch {
                    // Non-blocking
                  }
                  onFinished('student');
                }}
              />

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-academy-border">
                <Button variant="outline" size="sm" onClick={() => setStep(1)}>
                  {lang === 'ar' ? 'رجوع' : 'Back'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    try {
                      await updateUserOnboarding(account.uid, {
                        displayName: displayName.trim() || account.displayName,
                        learnerType: 'none',
                        interfaceLanguage: lang,
                        nativeLanguage: nativeLanguage.trim() || 'English',
                        timezone: timezone.trim() || 'UTC',
                        learningGoal: 'Academy Team Applicant',
                        currentLevel,
                        onboardingCompleted: true,
                      });
                    } catch {
                      // Non-blocking
                    }
                    onFinished('student');
                  }}
                >
                  {lang === 'ar' ? 'متابعة إلى المنصة' : 'Continue to Portal'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="space-y-1">
                <h1 className="text-xl font-semibold text-academy-navy tracking-tight">
                  {learnerType === 'child'
                    ? lang === 'ar'
                      ? 'بيانات الطفل وموافقة ولي الأمر'
                      : 'Child Profile & Parental Consent'
                    : lang === 'ar'
                    ? 'تفاصيل خطتك الدراسية'
                    : 'Your Study Preferences'}
                </h1>
                <p className="text-xs text-academy-subtle">
                  {lang === 'ar'
                    ? 'يمكنك تحديث التفضيلات والمنطقة الزمنية لاحقاً.'
                    : 'Your timezone ensures live classes display accurately in local time.'}
                </p>
              </div>

              <Input
                label={lang === 'ar' ? 'الاسم الكامل' : 'Your Name'}
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />

              {learnerType === 'child' && (
                <Input
                  label={lang === 'ar' ? 'اسم الطفل الأول' : 'Child First Name'}
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: زيد' : 'e.g., Zayd'}
                />
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label={lang === 'ar' ? 'اللغة الأم' : 'Native Language'}
                  type="text"
                  value={nativeLanguage}
                  onChange={(e) => setNativeLanguage(e.target.value)}
                />
                <Input
                  label={lang === 'ar' ? 'المنطقة الزمنية' : 'Timezone'}
                  type="text"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="font-mono"
                />
              </div>

              <Select
                label={lang === 'ar' ? 'المستوى الابتدائي (CEFR)' : 'Starting CEFR Level'}
                value={currentLevel}
                onChange={(e) => setCurrentLevel(e.target.value as CefrLevel)}
              >
                {CEFR_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </Select>

              <Textarea
                label={lang === 'ar' ? 'الهدف التعليمي' : 'Learning Goal'}
                rows={2}
                value={learningGoal}
                onChange={(e) => setLearningGoal(e.target.value)}
              />

              {learnerType === 'child' && (
                <label className="flex items-start gap-3 p-4 rounded-[12px] border border-academy-border bg-academy-canvas cursor-pointer text-xs text-academy-muted leading-relaxed">
                  <input
                    type="checkbox"
                    checked={parentConsent}
                    onChange={(e) => setParentConsent(e.target.checked)}
                    className="mt-0.5 accent-academy-emerald w-4 h-4 shrink-0"
                  />
                  <span>
                    {lang === 'ar'
                      ? 'أقرّ بصفتي ولي الأمر بموافقتي على إنشاء ملف تعلم للطفل مع إبقاء بيانات الدفع والتقارير تحت إشرافي.'
                      : 'I confirm as parent/guardian that I consent to this child learning profile and retain oversight of reports and billing.'}
                  </span>
                </label>
              )}

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-academy-border">
                <Button variant="outline" size="sm" onClick={() => setStep(1)}>
                  {lang === 'ar' ? 'رجوع' : 'Back'}
                </Button>
                <Button variant="secondary" disabled={saving} onClick={handleSubmit}>
                  {saving
                    ? lang === 'ar'
                      ? 'جارٍ الحفظ...'
                      : 'Saving...'
                    : lang === 'ar'
                    ? 'إكمال الإعداد'
                    : 'Complete Setup'}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
