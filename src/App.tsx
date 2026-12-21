/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { I18nProvider } from '@/src/i18n/I18nContext';
import { AuthProvider, useAuth } from '@/src/components/auth/AuthContext';
import { ToastProvider, useToast } from '@/src/components/ui/AcademyUI';
import { DhadMascot } from '@/src/components/ui/DhadMascot';
import { defaultPortalForRole } from '@/src/lib/permissions';
import { fetchPublicCatalog } from '@/src/services/academyService';
import type {
  CefrLevel,
  Course,
  Lesson,
  Plan,
  PortalView,
  Program,
  PublicTeacher,
} from '@/src/types/academy';
import { PublicLandingPage } from '@/src/pages/public/PublicLandingPage';
import { PlacementTestPage } from '@/src/pages/public/PlacementTestPage';
import { OnboardingPage } from '@/src/pages/portals/OnboardingPage';
import { StudentPortal } from '@/src/pages/portals/StudentPortal';
import { ParentPortal } from '@/src/pages/portals/ParentPortal';
import { TeacherPortal } from '@/src/pages/portals/TeacherPortal';
import { AdminPortal } from '@/src/pages/portals/AdminPortal';
import { FinancePortal } from '@/src/pages/portals/FinancePortal';

function AcademyAppShell() {
  const { authReady, user, account, isAdmin, isBootstrappedAdmin, signIn, signOut, refreshAccount } = useAuth();
  const { notify } = useToast();

  const [view, setView] = useState<PortalView>('public');
  const [recommendedLevel, setRecommendedLevel] = useState<CefrLevel | undefined>(undefined);
  const [preselectedPlan, setPreselectedPlan] = useState<Plan | null>(null);

  const [programs, setPrograms] = useState<Program[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [teachers, setTeachers] = useState<PublicTeacher[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);

  const loadCatalog = useCallback(async () => {
    try {
      const data = await fetchPublicCatalog(Boolean(user));
      setPrograms(data.programs);
      setCourses(data.courses);
      setLessons(data.lessons);
      setTeachers(data.teachers);
      setPlans(data.plans);
    } catch (err) {
      console.warn('Public catalog fetch note:', err);
    }
  }, [user]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const handleSignIn = async () => {
    try {
      const acc = await signIn();
      if (!acc) return;
      const resolvedAdmin =
        isBootstrappedAdmin ||
        acc.email?.toLowerCase() === 'abumahdi.harazi@gmail.com' ||
        acc.role === 'super_admin' ||
        acc.role === 'admin' ||
        acc.role === 'academic_manager' ||
        acc.role === 'academic_supervisor';
      if (resolvedAdmin) {
        setView('admin');
      } else if (!acc.onboardingCompleted && acc.role === 'student') {
        setView('onboarding');
      } else {
        setView(defaultPortalForRole(acc.role));
      }
      notify(`Signed in as ${acc.displayName}`, 'success');
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        notify('Sign-in popup was closed before completing.', 'info');
        return;
      }
      console.error('Sign in failed:', err);
      notify('Sign-in failed. Please try again.', 'error');
    }
  };

  const handleSignOut = async () => {
    setView('public');
    await signOut();
    notify('Signed out safely.', 'info');
  };

  const handleOpenPortal = () => {
    if (!account || !user) {
      void handleSignIn();
      return;
    }
    if (isAdmin || isBootstrappedAdmin) {
      setView('admin');
      return;
    }
    if (!account.onboardingCompleted && account.role === 'student') {
      setView('onboarding');
      return;
    }
    setView(defaultPortalForRole(account.role));
  };

  const handleOpenAdmin = () => {
    if (user && account && (isAdmin || isBootstrappedAdmin)) {
      setView('admin');
    }
  };

  const handleSelectPlan = async (plan: Plan) => {
    setPreselectedPlan(plan);
    if (!account || !user) {
      try {
        const acc = await signIn();
        if (!acc) return;
        setView(acc.role === 'parent' ? 'parent' : 'student');
      } catch (err) {
        const code = (err as { code?: string })?.code;
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
          notify('Sign-in popup was closed before completing.', 'info');
          return;
        }
        console.error('Sign in failed:', err);
        notify('Sign-in failed. Please try again.', 'error');
      }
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
        <div className="text-sm text-academy-navy font-semibold">Loading Dhad…</div>
      </div>
    );
  }

  if (view === 'placement') {
    return (
      <PlacementTestPage
        userUid={account?.uid ?? null}
        onBack={() => setView(account ? defaultPortalForRole(account.role) : 'public')}
        onComplete={(lvl) => {
          setRecommendedLevel(lvl);
          setView(account?.onboardingCompleted ? 'student' : 'onboarding');
        }}
        onSignInPrompt={handleSignIn}
      />
    );
  }

  if (view === 'onboarding' && user && account) {
    return (
      <OnboardingPage
        account={account}
        initialLevel={recommendedLevel}
        onFinished={async (nextPortal) => {
          await refreshAccount();
          setView(nextPortal);
        }}
      />
    );
  }

  if (user && account && view === 'student') {
    return (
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
    );
  }

  if (user && account && view === 'parent') {
    return (
      <ParentPortal
        account={account}
        plans={plans}
        isAdmin={isAdmin}
        activePortal={view}
        onSwitchPortal={handleSwitchPortal}
        onGoHome={() => setView('public')}
        onSignOut={handleSignOut}
      />
    );
  }

  if (user && account && view === 'teacher') {
    return (
      <TeacherPortal
        account={account}
        isAdmin={isAdmin}
        activePortal={view}
        onSwitchPortal={handleSwitchPortal}
        onGoHome={() => setView('public')}
        onSignOut={handleSignOut}
      />
    );
  }

  if (user && account && view === 'admin' && isAdmin) {
    return (
      <AdminPortal
        account={account}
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
    );
  }

  if (user && account && view === 'finance') {
    return (
      <FinancePortal
        account={account}
        plans={plans}
        isAdmin={isAdmin}
        activePortal={view}
        onSwitchPortal={handleSwitchPortal}
        onGoHome={() => setView('public')}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <PublicLandingPage
      programs={programs}
      courses={courses}
      lessons={lessons}
      teachers={teachers}
      plans={plans}
      isAuthenticated={Boolean(account)}
      isAdmin={isAdmin}
      onSignIn={handleSignIn}
      onOpenPortal={handleOpenPortal}
      onOpenAdmin={handleOpenAdmin}
      onStartPlacement={() => setView('placement')}
      onSelectPlan={handleSelectPlan}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <I18nProvider>
        <ToastProvider>
          <AuthProvider>
            <AcademyAppShell />
          </AuthProvider>
        </ToastProvider>
      </I18nProvider>
    </ErrorBoundary>
  );
}
