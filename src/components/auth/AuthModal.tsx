import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import type { Plan } from '@/src/types/academy';
import { Modal } from '@/src/components/ui/AcademyUI';
import { DhadMascot } from '@/src/components/ui/DhadMascot';
import { DHAD_EASE } from '@/src/components/ui/MotionPrimitives';

export type AuthModalMode = 'signin' | 'signup';

interface AuthModalProps {
  open: boolean;
  mode: AuthModalMode;
  selectedPlan?: Plan | null;
  onModeChange: (mode: AuthModalMode) => void;
  onClose: () => void;
  onContinueWithGoogle: () => Promise<string | null>;
}

function GoogleGlyph() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function AuthModal({
  open,
  mode,
  selectedPlan,
  onModeChange,
  onClose,
  onContinueWithGoogle,
}: AuthModalProps) {
  const { lang } = useI18n();
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const isSignup = mode === 'signup';

  const handleGoogleClick = async () => {
    setBusy(true);
    setErrorText(null);
    try {
      const error = await onContinueWithGoogle();
      if (error) {
        setErrorText(error);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidth="max-w-md"
      title={
        isSignup
          ? lang === 'ar'
            ? 'إنشاء حساب جديد في Arabic Best Class'
            : 'Create Your Free Arabic Best Class Account'
          : lang === 'ar'
          ? 'تسجيل الدخول إلى Arabic Best Class'
          : 'Sign In to Arabic Best Class'
      }
      subtitle={
        isSignup
          ? lang === 'ar'
            ? 'ابدأ رحلة طفلك أو رحلتك في العربية بكل سهولة.'
            : 'Start learning Modern Standard Arabic in seconds.'
          : lang === 'ar'
          ? 'مرحباً بعودتك! تابع دروسك وحصصك المباشرة.'
          : 'Welcome back! Continue your lessons and live classes.'
      }
    >
      <div className="space-y-5">
        {/* Editorial Arched Mascot Stage */}
        <div className="relative overflow-hidden flex flex-col items-center text-center gap-3 bg-[#F6F1E6] border border-academy-border rounded-[24px] p-5">
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-academy-emerald via-academy-gold to-academy-emerald"
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, scale: 0.9, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -6 }}
              transition={{ duration: 0.28, ease: DHAD_EASE }}
              className="flex flex-col items-center gap-2"
            >
              <DhadMascot size="md" variant={isSignup ? 'celebrate' : 'wave'} framed floating />
              <p className="font-display-editorial text-lg font-semibold text-academy-navy">
                {isSignup
                  ? lang === 'ar'
                    ? 'أهلاً بك يا صديقنا الجديد!'
                    : 'Welcome, new friend!'
                  : lang === 'ar'
                  ? 'سعيدون برؤيتك مجدداً!'
                  : 'So happy to see you again!'}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Selected Plan Context */}
        {selectedPlan && (
          <div className="flex items-center justify-between gap-3 bg-academy-emerald/8 border border-academy-emerald/25 rounded-[16px] px-4 py-3 text-xs">
            <div className="min-w-0">
              <div className="text-academy-emerald font-semibold">
                {lang === 'ar' ? 'الخطة المختارة' : 'Selected Plan'}
              </div>
              <div className="font-bold text-academy-navy truncate mt-0.5">
                {lang === 'ar' ? selectedPlan.nameAr : selectedPlan.nameEn}
              </div>
            </div>
            <div className="font-mono tabular-nums font-bold text-academy-navy text-sm shrink-0">
              ${selectedPlan.priceUsd}
            </div>
          </div>
        )}

        {/* Spring-Sliding layoutId Mode Switcher */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 p-1 rounded-full bg-academy-surface-muted border border-academy-border"
        >
          {(
            [
              { id: 'signup' as const, label: lang === 'ar' ? 'حساب جديد' : 'Create Account' },
              { id: 'signin' as const, label: lang === 'ar' ? 'تسجيل الدخول' : 'Sign In' },
            ]
          ).map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setErrorText(null);
                  onModeChange(item.id);
                }}
                className={`relative py-2.5 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-academy-muted hover:text-academy-navy'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="dhad-auth-mode-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-academy-navy"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tactile Google Action Button */}
        <motion.button
          type="button"
          disabled={busy}
          whileHover={busy ? undefined : { y: -1 }}
          whileTap={busy ? undefined : { scale: 0.985 }}
          onClick={handleGoogleClick}
          className="w-full flex items-center justify-center gap-3 rounded-full border border-academy-border-strong bg-white hover:bg-[#FFF9EB] hover:border-academy-gold/70 text-academy-navy font-semibold text-sm px-5 py-3.5 shadow-[0_8px_22px_rgba(20,36,58,0.06)] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {busy ? (
            <Loader2 className="w-5 h-5 animate-spin text-academy-emerald" />
          ) : (
            <GoogleGlyph />
          )}
          <span>
            {busy
              ? lang === 'ar'
                ? 'جارٍ الاتصال…'
                : 'Connecting…'
              : isSignup
              ? lang === 'ar'
                ? 'اشترك مجاناً بحساب Google'
                : 'Sign Up Free with Google'
              : lang === 'ar'
              ? 'تسجيل الدخول بحساب Google'
              : 'Continue with Google'}
          </span>
        </motion.button>

        <AnimatePresence>
          {errorText && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="rounded-[14px] bg-academy-error-soft border border-academy-error/25 px-3.5 py-2.5 text-xs text-academy-error font-medium leading-relaxed select-text"
            >
              {errorText}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quiet Reassurance List */}
        <ul className="space-y-2.5 text-xs text-academy-muted pt-4 border-t border-academy-border">
          <li className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-academy-emerald shrink-0" />
            <span>
              {lang === 'ar'
                ? 'بيئة آمنة للأطفال مع ربط مباشر ببوابة ولي الأمر'
                : 'Kid-safe environment with linked parent oversight'}
            </span>
          </li>
          <li className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-academy-gold shrink-0" />
            <span>
              {lang === 'ar'
                ? 'إنشاء الحساب مجاني ويتم تلقائياً في أول تسجيل دخول'
                : 'Account creation is free and automatic on your first sign-in'}
            </span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-academy-success shrink-0" />
            <span>
              {lang === 'ar'
                ? 'اختر مسار طفل (ولي أمر) أو بالغ أو قدّم طلب انضمام كمعلم'
                : 'Pick parent/child, adult learner, or apply as teacher/staff after sign-in'}
            </span>
          </li>
        </ul>

        {/* Switch prompt */}
        <div className="text-center text-xs text-academy-subtle pt-0.5">
          {isSignup ? (
            <button
              type="button"
              onClick={() => onModeChange('signin')}
              className="hover:text-academy-navy font-medium cursor-pointer"
            >
              {lang === 'ar'
                ? 'لديك حساب بالفعل؟ سجّل الدخول الآن'
                : 'Already have an account? Sign in'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onModeChange('signup')}
              className="inline-flex items-center gap-1.5 hover:text-academy-navy font-medium cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>
                {lang === 'ar'
                  ? 'مستخدم جديد؟ أنشئ حسابك المجاني'
                  : 'New to Arabic Best Class? Create a free account'}
              </span>
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
