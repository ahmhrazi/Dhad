/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { I18nProvider } from '@/src/i18n/I18nContext';
import { AuthProvider, useAuth } from '@/src/components/auth/AuthContext';
import { AuthModal, type AuthModalMode } from '@/src/components/auth/AuthModal';
import { ToastProvider, useToast } from '@/src/components/ui/AcademyUI';
import { OfflineIndicator } from '@/src/components/ui/PWAComponents';
import { SeoHeadSync } from '@/src/components/seo/SeoHeadSync';
import { DhadMascot } from '@/src/components/ui/DhadMascot';
import { defaultPortalForRole } from '@/src/lib/permissions';
import { paymentProvider } from '@/src/lib/adapters';
import { attachOrderPaymentDetails, fetchPublicCatalog } from '@/src/services/academyService';
import type {
  CefrLevel,
  Course,
  Lesson,
  Plan,
  PortalView,
  Program,
  PublicTeacher,
  Testimonial,
} from '@/src/types/academy';
import { PublicLandingPage } from '@/src/pages/public/PublicLandingPage';

function isChunkLoadError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('Loading chunk') ||
    msg.includes('ChunkLoadError')
  );
}

function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  chunkKey: string
) {
  return lazy(async () => {
    const reloadFlag = `abc_chunk_reload_${chunkKey}`;
    try {
      const mod = await factory();
      sessionStorage.removeItem(reloadFlag);
      return mod;
    } catch (err) {
      if (!isChunkLoadError(err)) throw err;
      // Retry once briefly in case the server just finished restarting
      await new Promise((r) => setTimeout(r, 350));
      try {
        const mod = await factory();
        sessionStorage.removeItem(reloadFlag);
        return mod;
      } catch (retryErr) {
        if (
          typeof window !== 'undefined' &&
          !sessionStorage.getItem(reloadFlag)
        ) {
          sessionStorage.setItem(reloadFlag, '1');
          window.location.reload();
          return new Promise<{ default: T }>(() => {});
        }
        throw retryErr;
      }
    }
  });
}

const PlacementTestPage = lazyWithRetry(
  () => import('@/src/pages/public/PlacementTestPage').then((m) => ({ default: m.PlacementTestPage })),
  'placement'
);
const OnboardingPage = lazyWithRetry(
  () => import('@/src/pages/portals/OnboardingPage').then((m) => ({ default: m.OnboardingPage })),
  'onboarding'
);
const StudentPortal = lazyWithRetry(
  () => import('@/src/pages/portals/StudentPortal').then((m) => ({ default: m.StudentPortal })),
  'student'
);
const ParentPortal = lazyWithRetry(
  () => import('@/src/pages/portals/ParentPortal').then((m) => ({ default: m.ParentPortal })),
  'parent'
);
const TeacherPortal = lazyWithRetry(
  () => import('@/src/pages/portals/TeacherPortal').then((m) => ({ default: m.TeacherPortal })),
  'teacher'
);
const AdminPortal = lazyWithRetry(
  () => import('@/src/pages/portals/AdminPortal').then((m) => ({ default: m.AdminPortal })),
  'admin'
);
const FinancePortal = lazyWithRetry(
  () => import('@/src/pages/portals/FinancePortal').then((m) => ({ default: m.FinancePortal })),
  'finance'
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-screen bg-academy-canvas flex flex-col items-center justify-center gap-3 px-4">
      <DhadMascot size="lg" floating />
      <p className="text-sm font-semibold text-academy-navy">Loading workspace…</p>
    </div>
  );
}

function AcademyAppShell() {
  const {
    authReady,
    user,
    account,
    isAdmin,
    isBootstrappedAdmin,
    signIn,
    signOut,
    refreshAccount,
    ensureAccount,
  } = useAuth();
  const { notify } = useToast();

  const [view, setView] = useState<PortalView>('public');
  const [recommendedLevel, setRecommendedLevel] = useState<CefrLevel | undefined>(undefined);
  const [preselectedPlan, setPreselectedPlan] = useState<Plan | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('signup');
  const [authModalPlan, setAuthModalPlan] = useState<Plan | null>(null);
  const hasAutoRoutedRef = useRef(false);

  const [programs, setPrograms] = useState<Program[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [teachers, setTeachers] = useState<PublicTeacher[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  const loadCatalog = useCallback(async () => {
    try {
      const data = await fetchPublicCatalog(Boolean(user));
      setPrograms(data.programs);
      setCourses(data.courses);
      setLessons(data.lessons);
      setTeachers(data.teachers);
      setPlans(data.plans);
      setTestimonials(data.testimonials);
    } catch (err) {
      console.warn('Public catalog fetch note:', err);
    }
  }, [user]);

  useEffect(() => {
    if (!authReady) return;
    void loadCatalog();
  }, [authReady, loadCatalog]);

  useEffect(() => {
    if (!authReady || typeof window === 'undefined') return;
    const handleOnline = () => {
      void loadCatalog();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [authReady, loadCatalog]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [view]);

  const canOpenAdminFor = useCallback(
    (acc: NonNullable<typeof account>) => {
      if (isBootstrappedAdmin) return true;
      if (
        Boolean(user?.emailVerified) &&
        user?.email?.toLowerCase() === 'abumahdi.harazi@gmail.com'
      ) {
        return true;
      }
      return (
        acc.role === 'super_admin' ||
        acc.role === 'admin' ||
        acc.role === 'academic_manager' ||
        acc.role === 'academic_supervisor' ||
        acc.role === 'content_manager' ||
        acc.role === 'support_agent'
      );
    },
    [isBootstrappedAdmin, user?.email, user?.emailVerified]
  );

  const routeForAccount = useCallback(
    (acc: NonNullable<typeof account>) => {
      if (canOpenAdminFor(acc)) {
        setView('admin');
        return;
      }
      if (!acc.onboardingCompleted && acc.role === 'student') {
        setView('onboarding');
        return;
      }
      setView(defaultPortalForRole(acc.role));
    },
    [canOpenAdminFor]
  );

  // Automatically redirect signed-in users to their dashboard once on initial load,
  // while still letting them visit Home explicitly via onGoHome.
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      hasAutoRoutedRef.current = false;
      return;
    }
    if (!account || hasAutoRoutedRef.current) return;
    hasAutoRoutedRef.current = true;
    if (view === 'public') {
      routeForAccount(account);
    }
  }, [authReady, user, account, view, routeForAccount]);

  // Verify online payment gateway redirect return parameters once signed in
  const handledPaymentReturnRef = useRef(false);
  useEffect(() => {
    if (!authReady || !user || !account || handledPaymentReturnRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const paymentState = params.get('payment');
    const orderId = params.get('orderId');
    const sessionId = params.get('session_id');
    if (!paymentState) return;
    handledPaymentReturnRef.current = true;

    const cleanUrl = () => {
      window.history.replaceState({}, document.title, window.location.pathname);
    };

    if (paymentState === 'cancelled') {
      cleanUrl();
      notify('تم إلغاء عملية الدفع. لم يتم خصم أي مبلغ.', 'info');
      return;
    }

    if (paymentState === 'success' && orderId && sessionId) {
      void (async () => {
        try {
          const token = await user.getIdToken();
          const verified = await paymentProvider.verifyOnlineSession({
            idToken: token,
            orderId,
            sessionId,
          });
          if (verified.verified && verified.paymentRef) {
            await attachOrderPaymentDetails(orderId, { paymentRef: verified.paymentRef }).catch(
              () => undefined
            );
            notify(
              `تم التحقق من عملية الدفع (${verified.paymentRef}). جارٍ اعتماد وتفعيل الاشتراك.`,
              'success'
            );
          } else {
            notify('تمت العودة من صفحة الدفع، وطلبك قيد المراجعة.', 'info');
          }
        } catch {
          notify('تعذر التحقق التلقائي من جلسة الدفع. يمكنك المتابعة مع فريق المالية.', 'warning');
        } finally {
          cleanUrl();
        }
      })();
    } else {
      cleanUrl();
    }
  }, [authReady, user, account, notify]);

  const openAuthModal = (mode: AuthModalMode, plan: Plan | null = null) => {
    setAuthModalMode(mode);
    setAuthModalPlan(plan);
    setAuthModalOpen(true);
  };

  const handleContinueWithGoogle = async (): Promise<string | null> => {
    try {
      const acc = await signIn();
      if (!acc) return 'Could not load your account profile. Please try again.';
      hasAutoRoutedRef.current = true;
      setAuthModalOpen(false);
      const pendingPlan = authModalPlan;
      setAuthModalPlan(null);

      if (pendingPlan) {
        setPreselectedPlan(pendingPlan);
        setView(acc.role === 'parent' ? 'parent' : 'student');
      } else {
        routeForAccount(acc);
      }
      notify(`Signed in as ${acc.displayName}`, 'success');
      return null;
    } catch (err) {
      const code = (err as { code?: string })?.code;
      const rawMessage = err instanceof Error ? err.message : '';

      // Parse structured FirestoreErrorInfo thrown after Google sign-in succeeds
      let firestoreErrText = '';
      if (rawMessage.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(rawMessage) as { error?: string; path?: string };
          if (typeof parsed?.error === 'string') {
            firestoreErrText = parsed.error;
          }
        } catch {
          // ignore non-JSON message
        }
      }
      const lowerFirestore = firestoreErrText.toLowerCase();

      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return 'تم إغلاق نافذة تسجيل الدخول قبل إكمالها. اضغط مرة أخرى للمتابعة.';
      }
      if (code === 'auth/popup-blocked') {
        return 'قام المتصفح بحظر نافذة تسجيل الدخول المنبثقة. اسمح بالنوافذ المنبثقة لهذا الموقع ثم أعد المحاولة.';
      }
      if (code === 'auth/unauthorized-domain') {
        return `هذا النطاق (${window.location.hostname}) غير مضاف ضمن النطاقات المصرّح بها في إعدادات Firebase Authentication (Authorized domains).`;
      }
      if (code === 'auth/network-request-failed') {
        return 'تعذر الاتصال بخدمة تسجيل الدخول. تحقق من اتصال الإنترنت أو تعطيل مانع الإعلانات/VPN وأعد المحاولة.';
      }
      if (code === 'auth/operation-not-allowed') {
        return 'تسجيل الدخول عبر Google غير مفعّل حالياً في إعدادات Firebase Authentication.';
      }
      if (code === 'auth/web-storage-unsupported') {
        return 'المتصفح يمنع تخزين بيانات الجلسة (Cookies / Storage). فعّل ملفات تعريف الارتباط أو جرّب خارج الوضع الخفي.';
      }
      if (code === 'auth/internal-error') {
        return 'حدث خطأ داخلي في نافذة Google (auth/internal-error). غالباً سببه إضافة مانع إعلانات أو حظر ملفات تعريف الارتباط للطرف الثالث في المتصفح.';
      }
      if (code === 'auth/account-exists-with-different-credential') {
        return 'هذا البريد الإلكتروني مرتبط بطريقة تسجيل دخول مختلفة. جرّب استخدام الحساب المرتبط سابقاً.';
      }
      if (code === 'auth/user-disabled') {
        return 'تم تعطيل هذا الحساب. يرجى التواصل مع إدارة الأكاديمية.';
      }
      if (lowerFirestore.includes('offline') || lowerFirestore.includes('unavailable') || lowerFirestore.includes('network')) {
        return 'تم التحقق من حساب Google، لكن تعذر الاتصال بقاعدة البيانات (انقطاع أو VPN/مانع إعلانات). أعد المحاولة بعد إيقاف الـ VPN أو تحديث الصفحة.';
      }
      if (
        rawMessage.includes('Missing or insufficient permissions') ||
        lowerFirestore.includes('permission')
      ) {
        return 'تم تسجيل الدخول عبر Google، لكن تعذر حفظ أو قراءة ملف الحساب بسبب صلاحيات قاعدة البيانات.';
      }
      console.error('Sign in failed:', err);
      const detail = code
        ? ` (${code})`
        : firestoreErrText
        ? ` (${firestoreErrText.slice(0, 90)})`
        : '';
      return `تعذر تسجيل الدخول الآن${detail}. تأكد من السماح بالنوافذ المنبثقة أو افتح الموقع في متصفح Chrome العادي وحاول مجدداً.`;
    }
  };

  const handleSignIn = () => openAuthModal('signin');
  const handleSignUp = () => openAuthModal('signup');

  const handleSignOut = async () => {
    hasAutoRoutedRef.current = false;
    setView('public');
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    await signOut();
    notify('Signed out safely.', 'info');
  };

  const handleOpenPortal = async () => {
    if (!user) {
      openAuthModal('signin');
      return;
    }
    try {
      const resolved = account ?? (await ensureAccount());
      if (!resolved) {
        notify('تعذر تحميل بيانات حسابك. يرجى تسجيل الخروج والدخول مجدداً.', 'error');
        return;
      }
      hasAutoRoutedRef.current = true;
      routeForAccount(resolved);
    } catch (err) {
      console.error('Open portal failed:', err);
      notify('تعذر فتح البوابة حالياً. تحقق من اتصال الإنترنت أو صلاحيات الحساب.', 'error');
    }
  };

  const handleOpenAdmin = async () => {
    if (!user) {
      openAuthModal('signin');
      return;
    }
    try {
      const resolved = account ?? (await ensureAccount());
      if (!resolved) {
        notify('تعذر تحميل حساب الإدارة. يرجى تسجيل الخروج والدخول مجدداً.', 'error');
        return;
      }
      hasAutoRoutedRef.current = true;
      if (canOpenAdminFor(resolved)) {
        setView('admin');
      } else {
        routeForAccount(resolved);
      }
    } catch (err) {
      console.error('Open admin failed:', err);
      notify('تعذر فتح لوحة التحكم حالياً. يرجى المحاولة مرة أخرى.', 'error');
    }
  };

  const handleSelectPlan = (plan: Plan) => {
    setPreselectedPlan(plan);
    if (!account || !user) {
      openAuthModal('signup', plan);
      return;
    }
    setView(account.role === 'parent' ? 'parent' : 'student');
  };

  const handleSwitchPortal = (next: PortalView) => {
    if (!isAdmin && account && defaultPortalForRole(account.role) !== next) {
      notify('Access restricted to your assigned academy role.', 'error');
      return;
    }
    setView(next);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-academy-canvas flex flex-col items-center justify-center gap-3 px-4">
        <DhadMascot size="lg" floating />
        <div className="text-sm text-academy-navy font-semibold">Loading Arabic Best Class…</div>
      </div>
    );
  }

  if (view === 'placement') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <SeoHeadSync view={view} />
        <PlacementTestPage
          userUid={account?.uid ?? null}
          onBack={() => setView('public')}
          onComplete={(lvl) => {
            setRecommendedLevel(lvl);
            if (isAdmin || isBootstrappedAdmin) {
              setView('admin');
            } else {
              setView(account?.onboardingCompleted ? 'student' : 'onboarding');
            }
          }}
          onSignInPrompt={handleSignIn}
        />
        <AuthModal
          open={authModalOpen}
          mode={authModalMode}
          selectedPlan={authModalPlan}
          onModeChange={setAuthModalMode}
          onClose={() => setAuthModalOpen(false)}
          onContinueWithGoogle={handleContinueWithGoogle}
        />
      </Suspense>
    );
  }

  if (view === 'onboarding' && user && account) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <SeoHeadSync view={view} />
        <OnboardingPage
          account={account}
          initialLevel={recommendedLevel}
          onFinished={async (nextPortal) => {
            await refreshAccount();
            setView(nextPortal);
          }}
        />
      </Suspense>
    );
  }

  if (user && account && view === 'student') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <SeoHeadSync view={view} />
        <StudentPortal
          account={account}
          programs={programs}
          courses={courses}
          lessons={lessons}
          teachers={teachers}
          plans={plans}
          isAdmin={isAdmin}
          activePortal={view}
          onSwitchPortal={handleSwitchPortal}
          onGoHome={() => setView('public')}
          onSignOut={handleSignOut}
          onStartPlacement={() => setView('placement')}
          preselectedPlan={preselectedPlan}
          onClearPreselectedPlan={() => setPreselectedPlan(null)}
        />
      </Suspense>
    );
  }

  if (user && account && view === 'parent') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <SeoHeadSync view={view} />
        <ParentPortal
          account={account}
          plans={plans}
          teachers={teachers}
          isAdmin={isAdmin}
          activePortal={view}
          onSwitchPortal={handleSwitchPortal}
          onGoHome={() => setView('public')}
          onSignOut={handleSignOut}
        />
      </Suspense>
    );
  }

  if (user && account && view === 'teacher') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <SeoHeadSync view={view} />
        <TeacherPortal
          account={account}
          isAdmin={isAdmin}
          activePortal={view}
          onSwitchPortal={handleSwitchPortal}
          onGoHome={() => setView('public')}
          onSignOut={handleSignOut}
        />
      </Suspense>
    );
  }

  if (user && account && view === 'admin' && canOpenAdminFor(account)) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <SeoHeadSync view={view} />
        <AdminPortal
          account={account}
          isBootstrappedAdmin={isBootstrappedAdmin}
          programs={programs}
          courses={courses}
          lessons={lessons}
          teachers={teachers}
          plans={plans}
          onRefreshCatalog={loadCatalog}
          activePortal={view}
          onSwitchPortal={handleSwitchPortal}
          onGoHome={() => setView('public')}
          onSignOut={handleSignOut}
        />
      </Suspense>
    );
  }

  if (user && account && view === 'finance') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <SeoHeadSync view={view} />
        <FinancePortal
          account={account}
          plans={plans}
          isAdmin={isAdmin}
          activePortal={view}
          onSwitchPortal={handleSwitchPortal}
          onGoHome={() => setView('public')}
          onSignOut={handleSignOut}
        />
      </Suspense>
    );
  }

  return (
    <>
      <SeoHeadSync view={view} />
      <PublicLandingPage
        programs={programs}
        courses={courses}
        lessons={lessons}
        teachers={teachers}
        plans={plans}
        testimonials={testimonials}
        isAuthenticated={Boolean(user)}
        isAdmin={isAdmin}
        userEmail={user?.email ?? undefined}
        onSignIn={handleSignIn}
        onSignUp={handleSignUp}
        onSignOut={handleSignOut}
        onOpenPortal={() => { void handleOpenPortal(); }}
        onOpenAdmin={() => { void handleOpenAdmin(); }}
        onStartPlacement={() => setView('placement')}
        onSelectPlan={handleSelectPlan}
      />
      <AuthModal
        open={authModalOpen}
        mode={authModalMode}
        selectedPlan={authModalPlan}
        onModeChange={setAuthModalMode}
        onClose={() => setAuthModalOpen(false)}
        onContinueWithGoogle={handleContinueWithGoogle}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <I18nProvider>
        <ToastProvider>
          <AuthProvider>
            <AcademyAppShell />
            <OfflineIndicator />
          </AuthProvider>
        </ToastProvider>
      </I18nProvider>
    </ErrorBoundary>
  );
}
