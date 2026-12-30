import { useCallback, useEffect, useRef, useState } from 'react';
import { Timestamp } from 'firebase/firestore';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  Link2,
  Lock,
  Paperclip,
  Play,
  TrendingUp,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { AlmMascotTrio, AlmRewardBadge } from '@/src/components/ui/AlmMascots';
import { playArabicSpeech } from '@/src/lib/arabicTts';
import { StaffApplicationForm } from '@/src/components/roles/StaffApplicationForm';
import { AttachmentPreview } from '@/src/components/ui/AttachmentPreview';
import {
  isValidExternalAttachmentUrl,
  uploadAssignmentAttachment,
  type UploadedAsset,
} from '@/src/services/storageService';
import { auth } from '@/src/lib/firebase';
import {
  cancelBooking,
  createBooking,
  createSupportTicket,
  enrollInCourse,
  fetchAssignments,
  fetchBookings,
  fetchEnrollments,
  fetchEntitlements,
  fetchLessonProgress,
  fetchNotifications,
  fetchOrders,
  fetchPlacementAttempts,
  fetchStudentsForUser,
  markNotificationRead,
  recordLessonProgress,
  submitAssignment,
} from '@/src/services/academyService';
import { CheckoutModal } from '@/src/components/billing/CheckoutModal';
import {
  DEFAULT_SLOT_OFFSETS_HOURS,
  getTeacherAvatarFallback,
  SEED_COURSES,
  SEED_LESSONS,
  SEED_PLANS,
  SEED_PROGRAMS,
  SEED_PUBLIC_TEACHERS,
  SEED_VOCABULARY,
} from '@/src/data/seedCatalog';
import {
  assignmentSubmissionSchema,
  supportTicketInputSchema,
  type Assignment,
  type Booking,
  type Course,
  type Entitlement,
  type Enrollment,
  type Lesson,
  type LessonProgress,
  type NotificationItem,
  type Order,
  type PlacementAttempt,
  type Plan,
  type PortalView,
  type Program,
  type PublicTeacher,
  type StudentProfile,
  type UserAccount,
} from '@/src/types/academy';
import { PortalShell, type PortalNavItem } from '@/src/components/layout/PortalShell';
import { LessonPlayer } from '@/src/components/learning/LessonPlayer';
import { VocabularyReviewModal } from '@/src/components/learning/VocabularyReviewModal';
import { SandboxClassroomModal } from '@/src/components/classroom/SandboxClassroomModal';
import { CourseCard, LearningPathStep } from '@/src/components/ui/CatalogCards';
import {
  Button,
  EmptyState,
  formatUtcForTimezone,
  Modal,
  ProgressBar,
  SkeletonRows,
  useToast,
} from '@/src/components/ui/AcademyUI';
import {
  Alert,
  Avatar,
  Card,
  Input,
  Select,
  StatStrip,
  StatusText,
  Textarea,
} from '@/src/components/ui/FormPrimitives';
import { DataTable } from '@/src/components/ui/DataTable';
import { InteractiveIconTile, Reveal } from '@/src/components/ui/MotionPrimitives';

interface StudentPortalProps {
  account: UserAccount;
  programs: Program[];
  courses: Course[];
  lessons: Lesson[];
  teachers: PublicTeacher[];
  plans: Plan[];
  isAdmin: boolean;
  activePortal: PortalView;
  onSwitchPortal: (next: PortalView) => void;
  onGoHome: () => void;
  onSignOut: () => void;
  onStartPlacement: () => void;
  preselectedPlan?: Plan | null;
  onClearPreselectedPlan?: () => void;
}

export function StudentPortal({
  account,
  programs,
  courses,
  lessons,
  teachers,
  plans,
  isAdmin,
  activePortal,
  onSwitchPortal,
  onGoHome,
  onSignOut,
  onStartPlacement,
  preselectedPlan,
  onClearPreselectedPlan,
}: StudentPortalProps) {
  const { lang, t } = useI18n();
  const { notify } = useToast();

  const [tab, setTab] = useState('overview');
  const [childPreviewMode, setChildPreviewMode] = useState(account.learnerType === 'child');
  const [loading, setLoading] = useState(true);

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [placements, setPlacements] = useState<PlacementAttempt[]>([]);
  const [studentProfiles, setStudentProfiles] = useState<StudentProfile[]>([]);

  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const enrollingCourseIdsRef = useRef<Set<string>>(new Set());
  const [activeRoom, setActiveRoom] = useState<Booking | null>(null);
  const [vocabOpen, setVocabOpen] = useState(false);
  const [weeklyGoal, setWeeklyGoal] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('gaa_weekly_goal'));
      return saved >= 1 && saved <= 7 ? saved : 3;
    } catch {
      return 3;
    }
  });

  const handleUpdateWeeklyGoal = (next: number) => {
    const clamped = Math.max(1, Math.min(7, next));
    setWeeklyGoal(clamped);
    try {
      localStorage.setItem('gaa_weekly_goal', String(clamped));
    } catch {
      // ignore storage errors
    }
  };

  // Booking modal
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [bookTeacherId, setBookTeacherId] = useState('');
  const [bookType, setBookType] = useState<'one_to_one' | 'group'>('one_to_one');
  const [bookSlotIso, setBookSlotIso] = useState('');
  const [bookTopic, setBookTopic] = useState('MSA Reading & Speaking Practice');
  const [bookingBusy, setBookingBusy] = useState(false);

  // Assignment submission
  const [submittingAsgId, setSubmittingAsgId] = useState<string | null>(null);
  const [submissionDraft, setSubmissionDraft] = useState('');
  const [submissionAttachment, setSubmissionAttachment] = useState<UploadedAsset | null>(null);
  const [submissionLinkDraft, setSubmissionLinkDraft] = useState('');
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [attachmentProgress, setAttachmentProgress] = useState(0);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const asgFileInputRef = useRef<HTMLInputElement | null>(null);

  // Checkout & Paywall Upgrade Prompt
  const [checkoutPlan, setCheckoutPlan] = useState<Plan | null>(null);
  const [upgradePrompt, setUpgradePrompt] = useState<'lesson' | 'live_class' | null>(null);

  // Support ticket
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketBusy, setTicketBusy] = useState(false);

  const displayPrograms = programs.length > 0 ? programs : (SEED_PROGRAMS as Program[]);
  const displayCourses = courses.length > 0 ? courses : (SEED_COURSES as Course[]);
  const displayLessons = lessons.length > 0 ? lessons : (SEED_LESSONS as Lesson[]);
  const displayTeachers = teachers.length > 0 ? teachers : SEED_PUBLIC_TEACHERS;
  const displayPlans = plans.length > 0 ? plans : SEED_PLANS;

  const isChild = childPreviewMode;

  const loadData = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser || currentUser.uid !== account.uid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      // Ensure Firestore receives a ready ID token before firing parallel queries
      await currentUser.getIdToken();
      if (!auth.currentUser || auth.currentUser.uid !== account.uid) {
        return;
      }
      const [enr, prg, asg, bkg, ord, ent, ntf, plc, stu] = await Promise.all([
        fetchEnrollments(account.uid, false),
        fetchLessonProgress(account.uid),
        fetchAssignments(account.uid, 'student'),
        fetchBookings(account.uid, 'student'),
        fetchOrders(account.uid, false),
        fetchEntitlements(account.uid, false),
        fetchNotifications(account.uid),
        fetchPlacementAttempts(account.uid),
        fetchStudentsForUser(account.uid, false).catch(() => [] as StudentProfile[]),
      ]);
      if (!auth.currentUser || auth.currentUser.uid !== account.uid) {
        return;
      }
      setEnrollments(enr);
      setProgress(prg);
      setAssignments(asg);
      setBookings(bkg);
      setOrders(ord);
      setEntitlements(ent);
      setNotifications(ntf);
      setPlacements(plc);
      setStudentProfiles(stu);
    } catch (err) {
      if (!auth.currentUser || auth.currentUser.uid !== account.uid) {
        return;
      }
      console.error('Student data load error:', err);
      notify('Could not refresh student portal records.', 'error');
    } finally {
      if (auth.currentUser?.uid === account.uid) {
        setLoading(false);
      }
    }
  }, [account.uid, notify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (preselectedPlan && !isChild) {
      setTab('billing');
      setCheckoutPlan(preselectedPlan);
      onClearPreselectedPlan?.();
    }
  }, [preselectedPlan, isChild, onClearPreselectedPlan]);

  const activeStudentProfile =
    studentProfiles.find((s) => s.userUid === account.uid) || studentProfiles[0] || null;
  const assignedTeacherUid = activeStudentProfile?.assignedTeacherUid || '';
  const assignedTeacherCard = assignedTeacherUid
    ? displayTeachers.find(
        (tc) => tc.linkedTeacherUid === assignedTeacherUid || tc.id === assignedTeacherUid
      )
    : undefined;

  useEffect(() => {
    if (displayTeachers.length > 0 && !bookTeacherId) {
      setBookTeacherId(assignedTeacherCard?.id || displayTeachers[0].id);
    }
    if (!bookSlotIso) {
      const d = new Date();
      d.setMinutes(0, 0, 0);
      d.setHours(d.getHours() + DEFAULT_SLOT_OFFSETS_HOURS[0]);
      setBookSlotIso(d.toISOString());
    }
  }, [displayTeachers, assignedTeacherCard, bookTeacherId, bookSlotIso]);

  const upcomingBookings = bookings.filter((b) => b.status === 'confirmed' || b.status === 'pending');
  const nextClass = upcomingBookings[0];
  const pendingAssignments = assignments.filter((a) => a.status === 'assigned');
  const completedLessons = progress.filter((p) => p.status === 'completed');
  const overallProgress =
    displayLessons.length > 0
      ? Math.round((completedLessons.length / displayLessons.length) * 100)
      : 0;
  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const activeEntitlement = entitlements.find((e) => e.status === 'active');
  const hasFullCourseAccess = Boolean(isAdmin || activeEntitlement);
  const hasLiveClassAccess = Boolean(
    isAdmin ||
      entitlements.some((e) => e.status === 'active' && e.accessScope !== 'self_paced')
  );
  const pendingPaymentOrder = orders.find((o) => o.status === 'pending');

  const allVocabCards = Object.values(SEED_VOCABULARY).flat();

  const nextLesson =
    displayLessons.find((l) => !completedLessons.some((p) => p.lessonId === l.id)) ||
    displayLessons[0];
  const activeCourseForHero = nextLesson
    ? displayCourses.find((c) => c.id === nextLesson.courseId)
    : undefined;
  const activeProgramForHero = activeCourseForHero
    ? displayPrograms.find((p) => p.id === activeCourseForHero.programId)
    : displayPrograms[0];

  const activeLessonCourse = activeLesson
    ? displayCourses.find((c) => c.id === activeLesson.courseId)
    : undefined;
  const activeLessonProgram = activeLessonCourse
    ? displayPrograms.find((p) => p.id === activeLessonCourse.programId)
    : undefined;
  const activeLessonIndex = activeLesson
    ? displayLessons.findIndex((l) => l.id === activeLesson.id)
    : -1;
  const prevLesson = activeLessonIndex > 0 ? displayLessons[activeLessonIndex - 1] : null;
  const nextLessonInSequence =
    activeLessonIndex >= 0 && activeLessonIndex < displayLessons.length - 1
      ? displayLessons[activeLessonIndex + 1]
      : null;

  const learningPathSlice = displayLessons.slice(0, 6);
  const goalProgressPct = Math.min(100, Math.round((completedLessons.length / weeklyGoal) * 100));

  const openBookLiveModal = () => {
    if (!hasLiveClassAccess) {
      if (isChild) {
        notify(
          lang === 'ar'
            ? 'اطلب من ولي أمرك تفعيل باقة تشمل الحصص المباشرة.'
            : 'Please ask your parent to activate a plan that includes live classes.',
          'info'
        );
        return;
      }
      setUpgradePrompt('live_class');
      return;
    }
    if (assignedTeacherCard) {
      setBookTeacherId(assignedTeacherCard.id);
    }
    setBookModalOpen(true);
  };

  const handleOpenLesson = async (lesson: Lesson) => {
    if (!hasFullCourseAccess && !lesson.isFreePreview) {
      if (isChild) {
        notify(
          lang === 'ar'
            ? 'هذا الدرس مقفول. اطلب من ولي أمرك تفعيل الاشتراك لفتحه.'
            : 'This lesson is locked. Ask your parent to unlock it with a subscription.',
          'info'
        );
        return;
      }
      setUpgradePrompt('lesson');
      return;
    }
    const course = displayCourses.find((c) => c.id === lesson.courseId);
    if (
      course &&
      !enrollments.some((e) => e.courseId === course.id) &&
      !enrollingCourseIdsRef.current.has(course.id)
    ) {
      enrollingCourseIdsRef.current.add(course.id);
      try {
        const enrId = await enrollInCourse({
          studentUid: account.uid,
          programId: course.programId,
          courseId: course.id,
          curriculumVersion: course.curriculumVersion,
          levelCode: course.levelCode,
        });
        setEnrollments((prev) =>
          prev.some((e) => e.courseId === course.id)
            ? prev
            : [
                ...prev,
                {
                  id: enrId,
                  studentUid: account.uid,
                  programId: course.programId,
                  courseId: course.id,
                  curriculumVersion: course.curriculumVersion,
                  levelCode: course.levelCode,
                  status: 'active',
                  progressPercent: 0,
                  createdAt: Timestamp.now(),
                  updatedAt: Timestamp.now(),
                },
              ]
        );
      } catch {
        // non-blocking enrollment sync
      } finally {
        enrollingCourseIdsRef.current.delete(course.id);
      }
    }
    setActiveLesson(lesson);
  };

  const handleCompleteLesson = async (score: number, passed: boolean) => {
    if (!activeLesson) return;
    const courseLessons = displayLessons.filter((l) => l.courseId === activeLesson.courseId);
    try {
      await recordLessonProgress({
        studentUid: account.uid,
        courseId: activeLesson.courseId,
        lessonId: activeLesson.id,
        curriculumVersion: activeLesson.curriculumVersion,
        score,
        passed,
        totalLessonsInCourse: courseLessons.length || 1,
      });
      await loadData();
      notify(
        passed
          ? lang === 'ar'
            ? 'تم حفظ إكمال الدرس ودرجتك!'
            : 'Lesson completed and score saved!'
          : lang === 'ar'
          ? 'تم حفظ المحاولة. أعد المحاولة لإكمال الدرس.'
          : 'Attempt saved. Score 60%+ to complete.',
        passed ? 'success' : 'info'
      );
    } catch {
      notify('Could not save lesson progress.', 'error');
    }
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenTeacher = displayTeachers.find((tc) => tc.id === bookTeacherId);
    if (!chosenTeacher) return;
    setBookingBusy(true);
    try {
      await createBooking({
        studentUid: account.uid,
        studentName: account.displayName,
        teacherUid: chosenTeacher.linkedTeacherUid || chosenTeacher.id,
        teacherName: chosenTeacher.displayName,
        lessonTitle: bookTopic.trim() || 'MSA Live Session',
        bookingType: bookType,
        startAtIso: bookSlotIso,
        durationMinutes: 45,
      });
      setBookModalOpen(false);
      await loadData();
      notify(
        lang === 'ar' ? 'تم تأكيد حجز الحصة المباشرة.' : 'Live class booked successfully.',
        'success'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Booking failed.', 'error');
    } finally {
      setBookingBusy(false);
    }
  };

  const handleCancelBooking = async (id: string) => {
    try {
      await cancelBooking(id);
      await loadData();
      notify(lang === 'ar' ? 'تم إلغاء الحجز.' : 'Booking cancelled.', 'info');
    } catch {
      notify('Could not cancel booking.', 'error');
    }
  };

  const handleAssignmentFileChange = async (
    asg: Assignment,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingAttachment(true);
    setAttachmentProgress(0);
    setAttachmentError(null);
    try {
      const uploaded = await uploadAssignmentAttachment(
        file,
        account.uid,
        asg.teacherUid,
        asg.id,
        lang,
        (pct) => setAttachmentProgress(pct)
      );
      setSubmissionAttachment(uploaded);
      setSubmissionLinkDraft('');
    } catch (err) {
      setAttachmentError(
        err instanceof Error
          ? err.message
          : lang === 'ar'
          ? 'تعذر رفع المرفق.'
          : 'Could not upload file.'
      );
    } finally {
      setUploadingAttachment(false);
    }
  };

  const handleAssignmentSubmit = async (id: string) => {
    const parsed = assignmentSubmissionSchema.safeParse({ submissionText: submissionDraft });
    if (!parsed.success) {
      notify('Please write at least 5 characters before submitting.', 'error');
      return;
    }
    const linkTrimmed = submissionLinkDraft.trim();
    if (linkTrimmed && !isValidExternalAttachmentUrl(linkTrimmed)) {
      notify(
        lang === 'ar'
          ? 'يرجى إدخال رابط خارجي صحيح يبدأ بـ https://'
          : 'Please enter a valid external link starting with https://',
        'error'
      );
      return;
    }
    try {
      await submitAssignment(
        id,
        parsed.data.submissionText,
        submissionAttachment
          ? {
              assetId: submissionAttachment.assetId,
              name: submissionAttachment.name,
              mimeType: submissionAttachment.mimeType,
            }
          : linkTrimmed
          ? {
              url: linkTrimmed,
              name: lang === 'ar' ? 'رابط مرفق خارجي' : 'External link',
            }
          : undefined
      );
      setSubmittingAsgId(null);
      setSubmissionDraft('');
      setSubmissionAttachment(null);
      setSubmissionLinkDraft('');
      setAttachmentError(null);
      await loadData();
      notify(lang === 'ar' ? 'تم تسليم الواجب.' : 'Assignment submitted for review.', 'success');
    } catch {
      notify('Failed to submit assignment.', 'error');
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = supportTicketInputSchema.safeParse({
      subject: ticketSubject,
      message: ticketMessage,
    });
    if (!parsed.success) {
      notify('Please enter a clear subject and message (10+ characters).', 'error');
      return;
    }
    setTicketBusy(true);
    try {
      await createSupportTicket(account.uid, parsed.data.subject, parsed.data.message);
      setTicketSubject('');
      setTicketMessage('');
      notify(lang === 'ar' ? 'تم إرسال طلب الدعم بنجاح.' : 'Support ticket submitted.', 'success');
    } catch {
      notify('Could not submit support ticket.', 'error');
    } finally {
      setTicketBusy(false);
    }
  };

  const navItems: PortalNavItem[] = [
    { id: 'overview', label: t.dashboard, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'courses', label: t.courses, icon: <BookOpen className="w-4 h-4" /> },
    {
      id: 'live',
      label: t.liveClasses,
      icon: <Calendar className="w-4 h-4" />,
      badge: upcomingBookings.length,
    },
    {
      id: 'assignments',
      label: t.assignments,
      icon: <ClipboardList className="w-4 h-4" />,
      badge: pendingAssignments.length,
    },
    { id: 'progress', label: t.progress, icon: <TrendingUp className="w-4 h-4" /> },
    ...(!isChild
      ? [{ id: 'billing', label: t.billing, icon: <CreditCard className="w-4 h-4" /> }]
      : []),
    {
      id: 'notifications',
      label: t.notifications,
      icon: <Bell className="w-4 h-4" />,
      badge: unreadNotifs,
    },
    { id: 'support', label: t.support, icon: <LifeBuoy className="w-4 h-4" /> },
  ];

  const firstName = (account.displayName || 'Learner').split(' ')[0];

  return (
    <PortalShell
      portalTitle={
        isChild
          ? lang === 'ar'
            ? 'بوابة الطفل'
            : 'Kids MSA Space'
          : lang === 'ar'
          ? 'بوابة الطالب'
          : 'Student Portal'
      }
      portalSubtitle={`CEFR ${account.currentLevel || 'A1'} · MSA`}
      activePortal={activePortal}
      isAdmin={isAdmin}
      onSwitchPortal={onSwitchPortal}
      navItems={navItems}
      activeTab={tab}
      onTabChange={(next) => {
        setActiveLesson(null);
        setTab(next);
      }}
      userName={account.displayName}
      onGoHome={onGoHome}
      onSignOut={onSignOut}
      mobileBottomNav
      headerAction={
        isAdmin ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const next = !childPreviewMode;
              setChildPreviewMode(next);
              if (next && tab === 'billing') setTab('overview');
            }}
          >
            {childPreviewMode ? 'Switch to Adult View' : 'Child-Safe Preview'}
          </Button>
        ) : undefined
      }
    >
      {activeLesson ? (
        <LessonPlayer
          lesson={activeLesson}
          isChildMode={isChild}
          programTitle={
            activeLessonProgram
              ? lang === 'ar'
                ? activeLessonProgram.titleAr
                : activeLessonProgram.titleEn
              : undefined
          }
          lessonPosition={activeLessonIndex >= 0 ? activeLessonIndex + 1 : undefined}
          totalLessons={displayLessons.length}
          onBack={() => setActiveLesson(null)}
          onComplete={handleCompleteLesson}
          onPrevLesson={prevLesson ? () => void handleOpenLesson(prevLesson) : undefined}
          onNextLesson={
            nextLessonInSequence ? () => void handleOpenLesson(nextLessonInSequence) : undefined
          }
        />
      ) : loading ? (
        <SkeletonRows count={4} />
      ) : (
        <div className="space-y-6">
          {/* Welcome Header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1
                className={`${
                  isChild ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                } font-semibold text-academy-navy tracking-tight`}
              >
                {isChild
                  ? lang === 'ar'
                    ? `أهلاً يا ${firstName}`
                    : `Welcome back, ${firstName}!`
                  : lang === 'ar'
                  ? `مرحباً، ${firstName}`
                  : `Welcome back, ${firstName}`}
              </h1>
              <p className="text-xs sm:text-sm text-academy-subtle mt-1">
                <span>{lang === 'ar' ? 'المستوى الحالي:' : 'Current level:'}</span>{' '}
                <span className="font-mono tabular-nums text-academy-emerald font-medium">
                  CEFR {account.currentLevel || 'A1'}
                </span>
                {activeEntitlement && !isChild && (
                  <>
                    <span className="mx-2 text-academy-border-strong">·</span>
                    <span className="text-academy-ink font-medium">
                      {lang === 'ar' ? 'استحقاق نشط:' : 'Plan:'}{' '}
                      {activeEntitlement.accessScope.replace('_', ' ')}
                    </span>
                  </>
                )}
              </p>
            </div>
            {isAdmin && (
              <div className="lg:hidden">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const next = !childPreviewMode;
                    setChildPreviewMode(next);
                    if (next && tab === 'billing') setTab('overview');
                  }}
                >
                  {childPreviewMode ? 'Adult View' : 'Child-Safe View'}
                </Button>
              </div>
            )}
          </div>

          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div className="space-y-6">
              {/* Section 05: Flagship Arabic Best Class Letter Playground Greeting & Continue Learning Hero */}
              {nextLesson && (
                <div className="relative overflow-hidden bg-[#2F5D46] text-white rounded-[30px] border-[3px] border-white p-6 sm:p-8 lg:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_8px_0_rgba(36,73,55,0.18),0_18px_36px_rgba(47,93,70,0.20)] gaa-hero-enter">
                  {/* Letter Confetti motif overlay (Section 08) */}
                  <div className="absolute inset-0 play-confetti-dark pointer-events-none" aria-hidden="true" />
                  {/* Soft decorative circles */}
                  <div className="absolute -top-12 -end-12 w-48 h-48 rounded-full bg-[#2A9D8F]/25 pointer-events-none" aria-hidden="true" />
                  <div className="absolute -bottom-14 start-12 w-36 h-36 rounded-full bg-[#D9A81F]/18 pointer-events-none" aria-hidden="true" />

                  <div className="relative space-y-3 max-w-2xl flex-1">
                    <div className="text-xs font-mono tabular-nums font-bold text-[#FDE391]">
                      {t.continueLearning}
                      {activeProgramForHero && (
                        <>
                          {' · '}
                          {lang === 'ar'
                            ? activeProgramForHero.titleAr
                            : activeProgramForHero.titleEn}
                        </>
                      )}
                      {' · CEFR '}
                      {nextLesson.levelCode} · {nextLesson.estimatedMinutes ?? 15} min
                    </div>
                    <h2 className="font-display-editorial text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug text-white">
                      {lang === 'ar' ? nextLesson.titleAr : nextLesson.titleEn}
                    </h2>
                    <p className="font-arabic-content text-xl sm:text-2xl text-white/95 pt-0.5 leading-[1.9]">
                      {nextLesson.arabicPassage}
                    </p>
                    <div className="pt-2 max-w-sm space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums font-bold text-white/85">
                        <span>
                          {lang === 'ar' ? 'تقدم المنهج العام' : 'Overall curriculum progress'}
                        </span>
                        <span>{overallProgress}%</span>
                      </div>
                      <div dir="ltr" className="h-3 rounded-full bg-black/20 border border-white/15 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#D9A81F] transition-all duration-500"
                          style={{ width: `${overallProgress}%` }}
                        />
                      </div>
                    </div>
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleOpenLesson(nextLesson)}
                        className="inline-flex items-center gap-2.5 bg-[#F27A5E] hover:bg-[#E5694B] text-white font-display-editorial font-extrabold text-base px-7 py-3.5 min-h-[52px] rounded-full shadow-[0_5px_0_rgba(165,64,42,0.55),0_12px_24px_rgba(242,122,94,0.30)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-white" />
                        <span>{lang === 'ar' ? 'متابعة الدرس' : 'Resume Lesson'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setVocabOpen(true)}
                        className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border-2 border-white/35 font-extrabold text-sm px-5 py-3 min-h-[48px] rounded-full transition-colors cursor-pointer"
                      >
                        <Layers className="w-4 h-4" />
                        <span>{lang === 'ar' ? 'مراجعة المفردات' : 'Flashcards'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Section 04: Mascot Letter Friends Trio */}
                  <div className="relative shrink-0 flex flex-col items-center justify-center self-center lg:self-end pt-2 lg:pt-0">
                    <AlmMascotTrio size={62} palette="playground" bounce />
                  </div>
                </div>
              )}

              {/* Section 05: 4 Colorful Quick-Action Tiles (Letters / Words / Sounds / Live) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
                <button
                  type="button"
                  onClick={() => setTab('courses')}
                  className="play-tile p-4 sm:p-5 flex items-center gap-3.5 text-start cursor-pointer"
                >
                  <span className="w-12 h-12 sm:w-13 sm:h-13 rounded-[18px] bg-[#F27A5E] text-white flex items-center justify-center shrink-0 shadow-[0_4px_0_rgba(217,94,66,0.30)]">
                    <BookOpen className="w-6 h-6" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display-editorial text-base font-extrabold text-[var(--play-ink)] truncate">
                      {lang === 'ar' ? 'الدروس' : 'Lessons'}
                    </div>
                    <div className="text-[11px] font-bold text-[var(--play-muted)] truncate tabular-nums">
                      {completedLessons.length}/{displayLessons.length} {lang === 'ar' ? 'مكتمل' : 'done'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setVocabOpen(true)}
                  className="play-tile p-4 sm:p-5 flex items-center gap-3.5 text-start cursor-pointer"
                >
                  <span className="w-12 h-12 sm:w-13 sm:h-13 rounded-[18px] bg-[#2A9D8F] text-white flex items-center justify-center shrink-0 shadow-[0_4px_0_rgba(32,123,112,0.30)]">
                    <Layers className="w-6 h-6" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display-editorial text-base font-extrabold text-[var(--play-ink)] truncate">
                      {lang === 'ar' ? 'المفردات' : 'Words'}
                    </div>
                    <div className="text-[11px] font-bold text-[var(--play-muted)] truncate tabular-nums">
                      {allVocabCards.length} {lang === 'ar' ? 'بطاقة' : 'cards'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (nextLesson?.arabicPassage) {
                      void playArabicSpeech({ text: nextLesson.arabicPassage, rate: 0.8 });
                      notify(
                        lang === 'ar' ? 'جارٍ تشغيل نطق درس اليوم...' : 'Playing today’s Arabic audio…',
                        'info'
                      );
                    } else {
                      setVocabOpen(true);
                    }
                  }}
                  className="play-tile p-4 sm:p-5 flex items-center gap-3.5 text-start cursor-pointer"
                >
                  <span className="w-12 h-12 sm:w-13 sm:h-13 rounded-[18px] bg-[#D9A81F] text-[#1F2D27] flex items-center justify-center shrink-0 shadow-[0_4px_0_rgba(181,135,14,0.30)]">
                    <Volume2 className="w-6 h-6" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display-editorial text-base font-extrabold text-[var(--play-ink)] truncate">
                      {lang === 'ar' ? 'الاستماع' : 'Sounds'}
                    </div>
                    <div className="text-[11px] font-bold text-[var(--play-muted)] truncate">
                      {lang === 'ar' ? 'نطق درس اليوم' : 'Hear lesson'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('live')}
                  className="play-tile p-4 sm:p-5 flex items-center gap-3.5 text-start cursor-pointer"
                >
                  <span className="w-12 h-12 sm:w-13 sm:h-13 rounded-[18px] bg-[#2F5D46] text-white flex items-center justify-center shrink-0 shadow-[0_4px_0_rgba(36,73,55,0.30)]">
                    <Video className="w-6 h-6" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display-editorial text-base font-extrabold text-[var(--play-ink)] truncate">
                      {lang === 'ar' ? 'الحصص المباشرة' : 'Live Class'}
                    </div>
                    <div className="text-[11px] font-bold text-[var(--play-muted)] truncate tabular-nums">
                      {upcomingBookings.length > 0
                        ? `${upcomingBookings.length} ${lang === 'ar' ? 'قادمة' : 'upcoming'}`
                        : lang === 'ar'
                        ? 'احجز حصتك'
                        : 'Book a slot'}
                    </div>
                  </div>
                </button>
              </div>

              {/* Section 09: Real-Data Milestone Sticker Badges + Progress Strip */}
              <div className="sticker-card p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-5 shrink-0">
                  <AlmRewardBadge
                    tone="sage"
                    size="sm"
                    topText="CEFR"
                    valueText={account.currentLevel || 'A1'}
                    bottomText={lang === 'ar' ? 'مستواك' : 'Level'}
                  />
                  <AlmRewardBadge
                    tone="gold"
                    size="sm"
                    topText={lang === 'ar' ? 'أنجزت' : 'Stars'}
                    valueText={String(completedLessons.length)}
                    bottomText={lang === 'ar' ? 'دروس' : 'Lessons'}
                  />
                  <AlmRewardBadge
                    tone="teal"
                    size="sm"
                    topText={lang === 'ar' ? 'التقدم' : 'Track'}
                    valueText={`${overallProgress}%`}
                    bottomText="MSA"
                  />
                </div>
                <div className="flex-1 w-full min-w-0 space-y-2.5 text-center md:text-start">
                  <h3 className="font-display-editorial text-lg font-extrabold text-[var(--play-ink)]">
                    {completedLessons.length > 0
                      ? lang === 'ar'
                        ? 'أحسنت يا بطل! استمر في التقدم'
                        : 'Great progress! Keep learning!'
                      : lang === 'ar'
                      ? 'هيا نبدأ رحلتك مع العربية!'
                      : 'Let’s start your Arabic journey!'}
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-[var(--play-muted)]">
                    {lang === 'ar'
                      ? `أكملت ${completedLessons.length} من أصل ${displayLessons.length} درساً في مسار الفصحى الحديثة.`
                      : `You have completed ${completedLessons.length} of ${displayLessons.length} lessons in the Modern Standard Arabic track.`}
                  </p>
                  <div className="max-w-md mx-auto md:mx-0">
                    <ProgressBar value={overallProgress} tone="gold" height="md" />
                  </div>
                </div>
              </div>

              {/* Unified Stat Strip */}
              <StatStrip
                items={[
                  {
                    label: lang === 'ar' ? 'نسبة الإنجاز' : 'Course Progress',
                    value: `${overallProgress}%`,
                    helper: <ProgressBar value={overallProgress} height="sm" />,
                    tone: 'emerald',
                  },
                  {
                    label: lang === 'ar' ? 'الدروس المكتملة' : 'Completed Lessons',
                    value: `${completedLessons.length} / ${displayLessons.length}`,
                    helper: lang === 'ar' ? 'مسار الفصحى الحديثة' : 'MSA track',
                  },
                  {
                    label: lang === 'ar' ? 'الحصة القادمة' : 'Next Live Class',
                    value: nextClass ? nextClass.lessonTitle || 'Scheduled' : '—',
                    helper: (
                      <button
                        type="button"
                        onClick={() => setTab('live')}
                        className="text-academy-emerald font-medium hover:underline cursor-pointer text-start"
                      >
                        {nextClass
                          ? formatUtcForTimezone(nextClass.startAtIso, account.timezone)
                          : lang === 'ar'
                          ? 'احجز حصتك الأولى'
                          : 'Book a live class'}
                      </button>
                    ),
                  },
                  {
                    label: lang === 'ar' ? 'الواجبات المعلقة' : 'Pending Assignments',
                    value: pendingAssignments.length,
                    helper: (
                      <button
                        type="button"
                        onClick={() => setTab('assignments')}
                        className="text-academy-emerald font-medium hover:underline cursor-pointer"
                      >
                        {lang === 'ar' ? 'عرض الواجبات' : 'Open assignments'}
                      </button>
                    ),
                  },
                ]}
              />

              {/* Assigned Educator Card */}
              {(assignedTeacherCard || assignedTeacherUid) && (
                <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-academy-emerald/20 bg-academy-emerald-soft/25">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {(() => {
                      const avatar = assignedTeacherCard
                        ? getTeacherAvatarFallback(assignedTeacherCard)
                        : null;
                      return avatar ? (
                        <img
                          src={avatar}
                          alt={assignedTeacherCard?.displayName || 'Educator'}
                          className="w-12 h-12 rounded-[12px] object-cover object-top border border-academy-border shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <Avatar
                          name={assignedTeacherCard?.displayName || 'Educator'}
                          size="md"
                          tone="emerald"
                        />
                      );
                    })()}
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-academy-emerald">
                        {lang === 'ar' ? 'معلمك المعيّن' : 'Your Assigned Educator'}
                      </div>
                      <div className="text-sm sm:text-base font-semibold text-academy-navy truncate">
                        {assignedTeacherCard
                          ? assignedTeacherCard.displayName
                          : lang === 'ar'
                          ? 'تم تعيين معلمك من إدارة الأكاديمية'
                          : 'Assigned by academy administration'}
                      </div>
                      {assignedTeacherCard && (
                        <div className="text-xs text-academy-muted truncate">
                          {lang === 'ar'
                            ? assignedTeacherCard.titleAr
                            : assignedTeacherCard.titleEn}
                        </div>
                      )}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={openBookLiveModal}
                    className="shrink-0"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'حجز حصة معه' : 'Book a Class'}</span>
                  </Button>
                </Card>
              )}

              {/* TS-007 Today's Learning Checklist & Visual Learning Path */}
              <div className="grid lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-academy-navy">
                        {lang === 'ar' ? 'خطة التعلم اليوم' : "Today's Learning"}
                      </h3>
                      <p className="text-xs text-academy-subtle mt-0.5">
                        {lang === 'ar'
                          ? 'خطوات عملية مرتبطة مباشرة ببياناتك الفعلية'
                          : 'Actionable steps linked directly to your active progress'}
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-academy-border">
                    {nextLesson && (
                      <div className="group py-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <InteractiveIconTile tone="emerald" size="sm">
                            <CheckCircle2 className="w-4 h-4" />
                          </InteractiveIconTile>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-academy-navy truncate">
                              {lang === 'ar' ? nextLesson.titleAr : nextLesson.titleEn}
                            </div>
                            <div className="text-xs text-academy-subtle">
                              {lang === 'ar'
                                ? `الدرس التفاعلي التالي · ${nextLesson.estimatedMinutes ?? 15} دقيقة`
                                : `Next interactive lesson · ${nextLesson.estimatedMinutes ?? 15} min`}
                            </div>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenLesson(nextLesson)}
                        >
                          {lang === 'ar' ? 'ابدأ' : 'Open'}
                        </Button>
                      </div>
                    )}

                    <div className="group py-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <InteractiveIconTile tone="gold" size="sm">
                          <Layers className="w-4 h-4" />
                        </InteractiveIconTile>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-academy-navy">
                            {lang === 'ar' ? 'مراجعة سريعة للمفردات' : 'Vocabulary Quick Review'}
                          </div>
                          <div className="text-xs text-academy-subtle font-mono tabular-nums">
                            {allVocabCards.length}{' '}
                            {lang === 'ar'
                              ? 'بطاقة مفردات من دروس المنهج'
                              : 'flashcards from active MSA lessons'}
                          </div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={allVocabCards.length === 0}
                        onClick={() => setVocabOpen(true)}
                      >
                        {lang === 'ar' ? 'مراجعة' : 'Review'}
                      </Button>
                    </div>

                    <div className="group py-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <InteractiveIconTile tone="navy" size="sm">
                          <ClipboardList className="w-4 h-4" />
                        </InteractiveIconTile>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-academy-navy">
                            {pendingAssignments.length > 0
                              ? lang === 'ar'
                                ? `${pendingAssignments.length} واجب بانتظار التسليم`
                                : `${pendingAssignments.length} pending assignment${
                                    pendingAssignments.length === 1 ? '' : 's'
                                  }`
                              : lang === 'ar'
                              ? 'لا توجد واجبات متأخرة'
                              : 'All assignments caught up'}
                          </div>
                          <div className="text-xs text-academy-subtle">
                            {lang === 'ar'
                              ? 'واجبات مسندة من معلمك المعتمد'
                              : 'Homework assigned by your academy educator'}
                          </div>
                        </div>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => setTab('assignments')}>
                        {lang === 'ar' ? 'عرض' : 'View'}
                      </Button>
                    </div>
                  </div>

                  {/* Calm Personal Weekly Goal (localStorage only — no fake streaks) */}
                  <div className="pt-4 border-t border-academy-border space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-academy-navy">
                          {lang === 'ar'
                            ? 'هدفي الأسبوعي الشخصي'
                            : 'Personal Study Goal'}
                        </div>
                        <div className="text-[11px] text-academy-subtle">
                          {lang === 'ar'
                            ? 'تفضيل محفوظ محلياً على جهازك فقط'
                            : 'Saved locally on this device'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono tabular-nums text-xs">
                        <button
                          type="button"
                          onClick={() => handleUpdateWeeklyGoal(weeklyGoal - 1)}
                          aria-label="Decrease weekly goal"
                          className="w-7 h-7 rounded-[8px] border border-academy-border hover:bg-academy-canvas cursor-pointer text-academy-navy"
                        >
                          −
                        </button>
                        <span className="px-2 font-semibold text-academy-navy">
                          {weeklyGoal} {lang === 'ar' ? 'دروس' : 'lessons'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateWeeklyGoal(weeklyGoal + 1)}
                          aria-label="Increase weekly goal"
                          className="w-7 h-7 rounded-[8px] border border-academy-border hover:bg-academy-canvas cursor-pointer text-academy-navy"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <ProgressBar
                      value={goalProgressPct}
                      tone="gold"
                      height="sm"
                      label={
                        lang === 'ar'
                          ? `${completedLessons.length} من ${weeklyGoal} دروس مكتملة`
                          : `${completedLessons.length} of ${weeklyGoal} completed`
                      }
                    />
                  </div>
                </Card>

                <Card className="lg:col-span-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-academy-navy">
                      {lang === 'ar' ? 'المسار التعليمي' : 'Your Learning Path'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setTab('courses')}
                      className="text-xs font-medium text-academy-emerald hover:underline cursor-pointer"
                    >
                      {lang === 'ar' ? 'كل الدروس' : 'Full syllabus'}
                    </button>
                  </div>
                  <div className="pt-1">
                    {learningPathSlice.map((lesson, idx) => {
                      const lp = progress.find((p) => p.lessonId === lesson.id);
                      const isDone = lp?.status === 'completed';
                      const isCurrent = nextLesson?.id === lesson.id && !isDone;
                      const isLocked = !hasFullCourseAccess && !lesson.isFreePreview;
                      return (
                        <LearningPathStep
                          key={lesson.id}
                          index={idx}
                          title={lang === 'ar' ? lesson.titleAr : lesson.titleEn}
                          meta={
                            isLocked
                              ? lang === 'ar'
                                ? 'مقفول'
                                : 'Locked'
                              : lp
                              ? `${lp.bestScore}%`
                              : `${lesson.estimatedMinutes ?? 15}m`
                          }
                          state={isDone ? 'completed' : isCurrent ? 'current' : 'upcoming'}
                          locked={isLocked}
                          isLast={idx === learningPathSlice.length - 1}
                          onClick={() => void handleOpenLesson(lesson)}
                        />
                      );
                    })}
                  </div>
                </Card>
              </div>

              {/* Upcoming Live Schedule & Placement Snapshot */}
              <Reveal>
                <div className="grid lg:grid-cols-12 gap-6">
                <Card className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-academy-navy">
                      {lang === 'ar' ? 'الحصص القادمة' : 'Upcoming Live Schedule'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setTab('live')}
                      className="text-xs font-medium text-academy-emerald hover:underline cursor-pointer"
                    >
                      {lang === 'ar' ? 'إدارة الحجوزات' : 'Manage'}
                    </button>
                  </div>
                  {upcomingBookings.length === 0 ? (
                    <div className="py-5 text-sm text-academy-subtle flex flex-wrap items-center justify-between gap-3">
                      <span>
                        {lang === 'ar'
                          ? 'لا توجد حصص مباشرة محجوزة حالياً.'
                          : 'No live sessions scheduled yet.'}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={openBookLiveModal}
                      >
                        {lang === 'ar' ? 'حجز حصة' : 'Book Class'}
                      </Button>
                    </div>
                  ) : (
                    <div className="divide-y divide-academy-border">
                      {upcomingBookings.slice(0, 3).map((b) => (
                        <div
                          key={b.id}
                          className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar name={b.teacherName || 'Educator'} size="sm" />
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-academy-navy truncate">
                                {b.lessonTitle || 'MSA Session'}
                              </div>
                              <div className="text-xs text-academy-subtle mt-0.5">
                                {b.teacherName} ·{' '}
                                {formatUtcForTimezone(b.startAtIso, account.timezone)}
                              </div>
                              {nextLesson && (
                                <div className="text-[11px] text-academy-emerald mt-0.5 truncate">
                                  {lang === 'ar' ? 'للتحضير: ' : 'Prep: '}
                                  {lang === 'ar' ? nextLesson.titleAr : nextLesson.titleEn}
                                </div>
                              )}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setActiveRoom(b)}
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>{lang === 'ar' ? 'دخول' : 'Join'}</span>
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                <Card className="lg:col-span-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-semibold text-academy-navy">
                      {lang === 'ar'
                        ? 'إعادة تقييم مستواك (CEFR)'
                        : 'Re-verify your Arabic CEFR level'}
                    </h3>
                    <p className="text-xs text-academy-muted leading-relaxed">
                      {lang === 'ar'
                        ? 'أعد اختبار تحديد المستوى في أي وقت لقياس تطورك الأكاديمي.'
                        : 'Take the placement diagnostic anytime to measure your MSA level growth.'}
                    </p>
                    <div className="text-xs font-mono tabular-nums text-academy-subtle pt-1">
                      {lang === 'ar' ? 'المحاولات المحفوظة:' : 'Saved attempts:'}{' '}
                      {placements.length}
                    </div>
                  </div>
                  <div>
                    <Button variant="outline" size="sm" onClick={onStartPlacement}>
                      {t.startPlacement}
                    </Button>
                  </div>
                </Card>
                </div>
              </Reveal>
            </div>
          )}

          {/* COURSES & CURRICULUM TAB */}
          {tab === 'courses' && (
            <div className="space-y-8">
              {!hasFullCourseAccess && !isChild && (
                <Alert
                  tone={pendingPaymentOrder ? 'info' : 'warning'}
                  title={
                    pendingPaymentOrder
                      ? lang === 'ar'
                        ? `لديك طلب دفع قيد المراجعة (${pendingPaymentOrder.orderNumber})`
                        : `Payment pending review (${pendingPaymentOrder.orderNumber})`
                      : lang === 'ar'
                      ? 'الدرس الأول من كل دورة متاح مجاناً للتجربة'
                      : 'Lesson 1 of each course is a free preview'
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mt-1">
                    <span>
                      {pendingPaymentOrder
                        ? lang === 'ar'
                          ? 'سيتم فتح جميع الدروس تلقائياً فور اعتماد الإدارة المالية لطلبك.'
                          : 'All lessons will unlock automatically once finance approves your order.'
                        : lang === 'ar'
                        ? 'اشترك في إحدى الباقات لفتح جميع الدروس، تصحيح الواجبات، وحجز الحصص المباشرة.'
                        : 'Subscribe to a plan to unlock all lessons, teacher feedback, and live classes.'}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setTab('billing')}
                    >
                      {lang === 'ar' ? 'عرض الباقات والاشتراك' : 'View Plans & Subscribe'}
                    </Button>
                  </div>
                </Alert>
              )}

              {displayPrograms.map((program) => {
                const progCourses = displayCourses.filter((c) => c.programId === program.id);
                return (
                  <div key={program.id} className="space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="text-lg font-semibold text-academy-navy tracking-tight">
                        {lang === 'ar' ? program.titleAr : program.titleEn}
                      </h2>
                      <span className="text-xs font-mono tabular-nums text-academy-subtle">
                        {progCourses.length}{' '}
                        {lang === 'ar'
                          ? 'دورات'
                          : progCourses.length === 1
                          ? 'course'
                          : 'courses'}
                      </span>
                    </div>
                    <div className="grid md:grid-cols-2 gap-5">
                      {progCourses.map((course, idx) => {
                        const courseLessons = displayLessons.filter((l) => l.courseId === course.id);
                        return (
                          <CourseCard
                            key={course.id}
                            course={course}
                            lessons={courseLessons}
                            progressList={progress}
                            hasFullAccess={hasFullCourseAccess}
                            playground
                            colorIndex={idx}
                            onSelectLesson={(lesson) => void handleOpenLesson(lesson)}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* LIVE CLASSES TAB */}
          {tab === 'live' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-academy-navy tracking-tight">
                  {t.liveClasses}
                </h2>
                <Button variant="secondary" size="sm" onClick={openBookLiveModal}>
                  <Calendar className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'حجز حصة جديدة' : 'Book Live Class'}</span>
                </Button>
              </div>

              {bookings.length === 0 ? (
                <EmptyState
                  icon={<Video className="w-5 h-5" />}
                  title={lang === 'ar' ? 'لا توجد حصص محجوزة بعد' : 'No live classes booked yet'}
                  description={
                    lang === 'ar'
                      ? 'اختر معلماً وموعداً مناسباً بتوقيتك المحلي لبدء الحصص المباشرة.'
                      : 'Book a 1-to-1 or small group Modern Standard Arabic session in your local timezone.'
                  }
                  action={
                    <Button variant="secondary" size="sm" onClick={openBookLiveModal}>
                      {lang === 'ar' ? 'احجز الآن' : 'Book Your First Class'}
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => (
                    <Card key={b.id} className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <Avatar name={b.teacherName || 'Educator'} size="md" />
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
                              <StatusText
                                tone={
                                  b.status === 'completed'
                                    ? 'success'
                                    : b.status === 'cancelled' || b.status === 'no_show'
                                    ? 'error'
                                    : 'info'
                                }
                                label={b.status}
                              />
                              <span className="text-academy-border-strong">·</span>
                              <span className="text-academy-subtle">
                                {b.bookingType === 'group' ? 'Group Class' : '1-to-1'}
                              </span>
                              <span className="text-academy-border-strong">·</span>
                              <span className="text-academy-subtle">{b.sessionRoomCode}</span>
                            </div>
                            <h3 className="font-semibold text-academy-navy">
                              {b.lessonTitle || 'MSA Session'}
                            </h3>
                            <p className="text-xs text-academy-muted">
                              {b.teacherName} · {formatUtcForTimezone(b.startAtIso, account.timezone)}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {(b.status === 'confirmed' || b.status === 'pending') && (
                            <>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setActiveRoom(b)}
                              >
                                <Video className="w-3.5 h-3.5" />
                                <span>{lang === 'ar' ? 'دخول الغرفة' : 'Join Room'}</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleCancelBooking(b.id)}
                              >
                                {t.cancel}
                              </Button>
                            </>
                          )}
                        </div>
                      </div>

                      {(b.status === 'confirmed' || b.status === 'pending') && (
                        <div className="pt-3 border-t border-academy-border text-xs text-academy-muted flex flex-wrap items-center justify-between gap-2">
                          <span>
                            <strong className="text-academy-navy font-medium">
                              {lang === 'ar' ? 'التحضير قبل الحصة: ' : 'Pre-Class Prep: '}
                            </strong>
                            {nextLesson
                              ? lang === 'ar'
                                ? `راجع مفردات درس "${nextLesson.titleAr}" قبل الدخول.`
                                : `Review vocabulary from "${nextLesson.titleEn}" before joining.`
                              : lang === 'ar'
                              ? 'جهّز ملاحظاتك للأسئلة المباشرة مع المعلم.'
                              : 'Bring any pronunciation or reading questions for your educator.'}
                          </span>
                          {allVocabCards.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setVocabOpen(true)}
                              className="text-academy-emerald font-medium hover:underline cursor-pointer shrink-0"
                            >
                              {lang === 'ar' ? 'مراجعة المفردات' : 'Review flashcards'}
                            </button>
                          )}
                        </div>
                      )}

                      {(b.lessonSummary || b.recommendations) && (
                        <div className="pt-3 border-t border-academy-border grid md:grid-cols-2 gap-3 text-xs">
                          {b.lessonSummary && (
                            <div className="bg-academy-canvas border border-academy-border rounded-[12px] p-3.5 whitespace-pre-line leading-relaxed text-academy-ink">
                              <div className="font-semibold text-academy-navy mb-1">
                                {lang === 'ar' ? 'ملخص وتقرير المعلم' : 'Teacher Lesson Report'}
                              </div>
                              {b.lessonSummary}
                            </div>
                          )}
                          {b.recommendations && (
                            <div className="bg-academy-canvas border border-academy-border rounded-[12px] p-3.5 leading-relaxed text-academy-ink">
                              <div className="font-semibold text-academy-emerald mb-1">
                                {lang === 'ar'
                                  ? 'توصيات للحصة القادمة'
                                  : 'Next-Class Recommendations'}
                              </div>
                              {b.recommendations}
                            </div>
                          )}
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ASSIGNMENTS TAB */}
          {tab === 'assignments' && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-academy-navy tracking-tight">
                {t.assignments}
              </h2>
              {assignments.length === 0 ? (
                <EmptyState
                  icon={<ClipboardList className="w-5 h-5" />}
                  title={lang === 'ar' ? 'لا توجد واجبات حالياً' : 'No assignments yet'}
                  description={
                    lang === 'ar'
                      ? 'سيقوم معلمك بتكليفك بالواجبات المرتبطة بالدروس هنا.'
                      : 'Homework assigned by your certified educator will appear here for submission and feedback.'
                  }
                />
              ) : (
                <div className="space-y-3">
                  {assignments.map((asg) => (
                    <Card key={asg.id} className="space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-semibold text-academy-navy">
                          {lang === 'ar' ? asg.titleAr || asg.titleEn : asg.titleEn}
                        </h3>
                        <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                          <StatusText
                            tone={
                              asg.status === 'graded'
                                ? 'success'
                                : asg.status === 'submitted'
                                ? 'info'
                                : 'warning'
                            }
                            label={asg.status}
                          />
                          {asg.grade !== undefined && (
                            <span className="text-academy-navy font-semibold">
                              · {asg.grade}/100
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-academy-muted leading-relaxed">
                        {asg.instructions}
                      </p>
                      {(asg.attachmentAssetId || asg.attachmentUrl) && (
                        <AttachmentPreview
                          assetId={asg.attachmentAssetId}
                          url={asg.attachmentUrl}
                          name={asg.attachmentName}
                          mimeType={asg.attachmentMime}
                        />
                      )}
                      {asg.teacherFeedback && (
                        <Alert tone="success" title="Educator Feedback">
                          {asg.teacherFeedback}
                        </Alert>
                      )}
                      {asg.status === 'assigned' &&
                        (submittingAsgId === asg.id ? (
                          <div className="space-y-3 pt-2 border-t border-academy-border">
                            <Textarea
                              rows={3}
                              value={submissionDraft}
                              onChange={(e) => setSubmissionDraft(e.target.value)}
                              placeholder={
                                lang === 'ar'
                                  ? 'اكتب إجابتك باللغة العربية هنا…'
                                  : 'Write your Arabic answer here…'
                              }
                              className="font-arabic-content text-base"
                            />
                            <div className="space-y-2.5">
                              <input
                                ref={asgFileInputRef}
                                type="file"
                                accept="application/pdf,image/jpeg,image/png,image/webp,audio/mpeg,audio/wav,audio/mp4,audio/webm,audio/ogg"
                                className="hidden"
                                onChange={(e) => void handleAssignmentFileChange(asg, e)}
                              />
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={uploadingAttachment}
                                  onClick={() => asgFileInputRef.current?.click()}
                                >
                                  <Paperclip className="w-3.5 h-3.5" />
                                  <span>
                                    {uploadingAttachment
                                      ? `${attachmentProgress}%`
                                      : lang === 'ar'
                                      ? 'إرفاق ملف (صورة / صوت / PDF)'
                                      : 'Attach File (Image / Audio / PDF)'}
                                  </span>
                                </Button>
                                <span className="text-[11px] text-academy-subtle">
                                  {lang === 'ar'
                                    ? 'الصور تُضغط تلقائياً · الصوت/PDF حتى 650 KB'
                                    : 'Photos auto-compress · Audio/PDF up to 650 KB'}
                                </span>
                              </div>
                              {uploadingAttachment && (
                                <div className="w-full h-1.5 rounded-full bg-academy-border overflow-hidden">
                                  <div
                                    className="h-full bg-academy-emerald transition-all duration-150"
                                    style={{ width: `${attachmentProgress}%` }}
                                  />
                                </div>
                              )}
                              {attachmentError && (
                                <p className="text-xs text-academy-error">{attachmentError}</p>
                              )}
                              {submissionAttachment ? (
                                <div className="flex items-center justify-between gap-2 rounded-[10px] border border-academy-emerald/30 bg-academy-emerald/5 px-3 py-2 text-xs text-academy-navy">
                                  <span className="truncate font-medium">
                                    {submissionAttachment.name}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={lang === 'ar' ? 'إزالة المرفق' : 'Remove attachment'}
                                    onClick={() => setSubmissionAttachment(null)}
                                    className="text-academy-subtle hover:text-academy-error cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <Link2 className="w-3.5 h-3.5 text-academy-subtle shrink-0" />
                                  <Input
                                    placeholder={
                                      lang === 'ar'
                                        ? 'أو ألصق رابط Google Drive للملفات الكبيرة (https://...)'
                                        : 'Or paste a Google Drive link for larger files (https://...)'
                                    }
                                    value={submissionLinkDraft}
                                    onChange={(e) => setSubmissionLinkDraft(e.target.value)}
                                    className="text-xs font-mono"
                                  />
                                </div>
                              )}
                            </div>
                            <div className="flex gap-2 justify-end">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSubmittingAsgId(null);
                                  setSubmissionAttachment(null);
                                  setSubmissionLinkDraft('');
                                  setAttachmentError(null);
                                }}
                              >
                                {t.cancel}
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                disabled={uploadingAttachment}
                                onClick={() => handleAssignmentSubmit(asg.id)}
                              >
                                {t.submit}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSubmittingAsgId(asg.id);
                                setSubmissionAttachment(null);
                                setSubmissionLinkDraft('');
                                setAttachmentError(null);
                              }}
                            >
                              {lang === 'ar' ? 'تسليم الإجابة' : 'Submit Work'}
                            </Button>
                          </div>
                        ))}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROGRESS TAB */}
          {tab === 'progress' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-academy-navy tracking-tight">
                {t.progress}
              </h2>
              <div className="grid md:grid-cols-2 gap-5">
                <Card className="space-y-5">
                  <h3 className="text-sm font-semibold text-academy-navy">
                    {lang === 'ar' ? 'تقدم المهارات الأساسية' : 'Core Skill Tracking'}
                  </h3>
                  <ProgressBar
                    value={overallProgress}
                    label={lang === 'ar' ? 'القراءة والمفردات' : 'Reading & Vocabulary'}
                  />
                  <ProgressBar
                    value={Math.min(100, overallProgress + (completedLessons.length > 0 ? 10 : 0))}
                    label={lang === 'ar' ? 'الاستماع' : 'Listening'}
                  />
                  <ProgressBar
                    value={Math.min(
                      100,
                      bookings.filter((b) => b.status === 'completed').length * 25
                    )}
                    label={lang === 'ar' ? 'المحادثة المباشرة' : 'Live Speaking'}
                    tone="navy"
                  />
                  <ProgressBar
                    value={Math.min(
                      100,
                      assignments.filter((a) => a.status !== 'assigned').length * 33
                    )}
                    label={lang === 'ar' ? 'الكتابة والواجبات' : 'Writing & Assignments'}
                    tone="gold"
                  />
                </Card>

                <Card className="space-y-4">
                  <h3 className="text-sm font-semibold text-academy-navy">
                    {lang === 'ar' ? 'سجل نتائج الدروس' : 'Lesson Score History'}
                  </h3>
                  {progress.length === 0 ? (
                    <p className="text-sm text-academy-subtle py-4">
                      {lang === 'ar'
                        ? 'أكمل أول درس تفاعلي لعرض درجاتك.'
                        : 'Complete your first interactive lesson to track scores.'}
                    </p>
                  ) : (
                    <div className="divide-y divide-academy-border text-sm">
                      {progress.map((lp) => {
                        const lsn = displayLessons.find((l) => l.id === lp.lessonId);
                        return (
                          <div
                            key={lp.id}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <span className="text-academy-ink truncate">
                              {lsn ? (lang === 'ar' ? lsn.titleAr : lsn.titleEn) : lp.lessonId}
                            </span>
                            <span className="font-mono tabular-nums text-xs font-medium text-academy-emerald shrink-0">
                              {lp.bestScore}% · {lp.attemptsCount}x
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              </div>
            </div>
          )}

          {/* BILLING & SANDBOX CHECKOUT (Adult Only — strictly omitted in Child Mode) */}
          {tab === 'billing' && !isChild && (
            <div className="space-y-6">
              <Alert tone="warning" title="Sandbox Commerce Mode">
                {t.sandboxNotice}
              </Alert>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {displayPlans.map((plan) => (
                  <Card key={plan.id} className="flex flex-col justify-between gap-5">
                    <div className="space-y-1.5">
                      <h3 className="font-semibold text-academy-navy text-sm">
                        {lang === 'ar' ? plan.nameAr : plan.nameEn}
                      </h3>
                      <p className="text-2xl font-semibold font-mono tabular-nums text-academy-navy">
                        ${plan.priceUsd}
                      </p>
                      <p className="text-xs text-academy-subtle leading-relaxed">
                        {plan.targetAudienceEn}
                      </p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => setCheckoutPlan(plan)}>
                      {lang === 'ar' ? 'شراء تجريبي' : 'Sandbox Checkout'}
                    </Button>
                  </Card>
                ))}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-academy-navy">
                  {lang === 'ar' ? 'الطلبات والاستحقاقات' : 'Order History & Entitlements'}
                </h3>
                <DataTable
                  rows={orders}
                  rowKey={(ord) => ord.id}
                  searchPlaceholder="Search invoices or plans…"
                  searchText={(ord) => `${ord.orderNumber} ${ord.planName || ord.planId} ${ord.status}`}
                  emptyMessage="No orders recorded yet."
                  mobileTitle={(ord) => ord.orderNumber}
                  columns={[
                    {
                      key: 'orderNumber',
                      header: 'Invoice',
                      sortable: true,
                      sortValue: (o) => o.orderNumber,
                      render: (o) => (
                        <span className="font-mono tabular-nums text-xs text-academy-navy">
                          {o.orderNumber}
                        </span>
                      ),
                    },
                    {
                      key: 'plan',
                      header: 'Plan',
                      render: (o) => <span className="text-academy-ink">{o.planName || o.planId}</span>,
                    },
                    {
                      key: 'total',
                      header: 'Total',
                      align: 'end',
                      sortable: true,
                      sortValue: (o) => o.totalUsd,
                      render: (o) => (
                        <span className="font-mono tabular-nums font-medium text-academy-navy">
                          ${o.totalUsd.toFixed(2)}
                        </span>
                      ),
                    },
                    {
                      key: 'status',
                      header: 'Status',
                      align: 'end',
                      render: (o) => (
                        <StatusText
                          tone={o.status === 'paid' ? 'success' : 'neutral'}
                          label={o.status}
                        />
                      ),
                    },
                  ]}
                />
              </div>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {tab === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-academy-navy tracking-tight">
                {t.notifications}
              </h2>
              {notifications.length === 0 ? (
                <EmptyState
                  icon={<Bell className="w-5 h-5" />}
                  title={lang === 'ar' ? 'لا توجد إشعارات' : 'All caught up'}
                  description="Updates about bookings, assignments, and billing confirmations appear here."
                />
              ) : (
                <div className="space-y-2.5">
                  {notifications.map((n) => (
                    <Card
                      key={n.id}
                      padding="sm"
                      className={`flex items-start justify-between gap-4 ${
                        n.read ? 'opacity-75' : 'border-academy-emerald/45'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-sm font-semibold text-academy-navy">
                          {lang === 'ar' ? n.titleAr || n.titleEn : n.titleEn}
                        </div>
                        <p className="text-xs text-academy-muted leading-relaxed">
                          {lang === 'ar' ? n.bodyAr || n.bodyEn : n.bodyEn}
                        </p>
                      </div>
                      {!n.read && (
                        <button
                          type="button"
                          onClick={async () => {
                            await markNotificationRead(n.id);
                            await loadData();
                          }}
                          className="text-xs font-medium text-academy-emerald hover:underline shrink-0 cursor-pointer"
                        >
                          Mark read
                        </button>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SUPPORT TAB */}
          {tab === 'support' && (
            <div className="space-y-6 max-w-2xl">
              <Card>
                <form onSubmit={handleCreateTicket} className="space-y-5">
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-academy-navy tracking-tight">
                      {lang === 'ar' ? 'طلب دعم فني أو أكاديمي' : 'Contact Academy Support'}
                    </h2>
                    <p className="text-xs text-academy-subtle">
                      {lang === 'ar'
                        ? 'يرد فريق الدعم الأكاديمي على استفسارات الجدول والمناهج والحساب.'
                        : 'Our academic support team responds to schedule, curriculum, and account requests.'}
                    </p>
                  </div>
                  <Input
                    label={lang === 'ar' ? 'الموضوع' : 'Subject'}
                    type="text"
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    placeholder={
                      lang === 'ar'
                        ? 'استفسار عن موعد حصة أو المنهج…'
                        : 'Schedule question, curriculum help…'
                    }
                  />
                  <Textarea
                    label={lang === 'ar' ? 'الرسالة' : 'Message'}
                    rows={4}
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    placeholder={
                      lang === 'ar'
                        ? 'اكتب تفاصيل طلبك لنساعدك سريعاً…'
                        : 'Describe how we can help…'
                    }
                  />
                  <Button type="submit" disabled={ticketBusy}>
                    {ticketBusy ? t.loading : t.submit}
                  </Button>
                </form>
              </Card>

              <Card className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-academy-navy tracking-tight">
                    {lang === 'ar'
                      ? 'الانضمام كمعلم أو كادر إداري'
                      : 'Apply as Teacher or Academy Staff'}
                  </h2>
                  <p className="text-xs text-academy-subtle">
                    {lang === 'ar'
                      ? 'قدّم طلبك هنا وسيراجعه مدير الأكاديمية لترقية حسابك إلى الدور المناسب.'
                      : 'Submit your background and our admin will review and promote your account role.'}
                  </p>
                </div>
                <StaffApplicationForm account={account} compact />
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Book Live Class Modal */}
      <Modal
        open={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        title={lang === 'ar' ? 'حجز حصة مباشرة' : 'Book a Live MSA Class'}
        subtitle={`Displayed in ${account.timezone || 'your local timezone'}`}
      >
        <form onSubmit={handleCreateBooking} className="space-y-4">
          <Select
            label="Educator"
            value={bookTeacherId}
            onChange={(e) => setBookTeacherId(e.target.value)}
          >
            {displayTeachers.map((tc) => (
              <option key={tc.id} value={tc.id}>
                {tc.displayName} — {lang === 'ar' ? tc.titleAr : tc.titleEn}
                {assignedTeacherCard?.id === tc.id
                  ? lang === 'ar'
                    ? ' (معلمك المعيّن)'
                    : ' (Assigned)'
                  : ''}
              </option>
            ))}
          </Select>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-academy-muted">Session Format</div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                size="sm"
                variant={bookType === 'one_to_one' ? 'primary' : 'outline'}
                onClick={() => setBookType('one_to_one')}
              >
                1-to-1 Private
              </Button>
              <Button
                type="button"
                size="sm"
                variant={bookType === 'group' ? 'primary' : 'outline'}
                onClick={() => setBookType('group')}
              >
                Small Group (max 6)
              </Button>
            </div>
          </div>
          <Select
            label={`Available Time Slots (${account.timezone || 'Local Time'})`}
            value={bookSlotIso}
            onChange={(e) => setBookSlotIso(e.target.value)}
            className="font-mono"
          >
            {DEFAULT_SLOT_OFFSETS_HOURS.map((offset) => {
              const d = new Date();
              d.setMinutes(0, 0, 0);
              d.setHours(d.getHours() + offset);
              const iso = d.toISOString();
              return (
                <option key={offset} value={iso}>
                  {formatUtcForTimezone(iso, account.timezone)}
                </option>
              );
            })}
          </Select>
          <Input
            label="Session Topic"
            type="text"
            value={bookTopic}
            onChange={(e) => setBookTopic(e.target.value)}
          />
          <div className="pt-3 border-t border-academy-border flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setBookModalOpen(false)}
            >
              {t.cancel}
            </Button>
            <Button type="submit" variant="secondary" size="sm" disabled={bookingBusy}>
              {bookingBusy ? 'Booking…' : 'Confirm Booking'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Subscription / Upgrade Prompt Modal */}
      <Modal
        open={upgradePrompt !== null}
        onClose={() => setUpgradePrompt(null)}
        title={
          upgradePrompt === 'live_class'
            ? lang === 'ar'
              ? 'الحصص المباشرة تتطلب باقة مفعّلة'
              : 'Live Classes Require a Plan'
            : lang === 'ar'
            ? 'افتح جميع الدروس باشتراكك'
            : 'Unlock All Lessons'
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 leading-relaxed">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>
              {upgradePrompt === 'live_class'
                ? lang === 'ar'
                  ? 'حجز الحصص المباشرة مع المعلمين متاح ضمن الباقات التي تتضمن رصيد حصص مباشرة (الخطة الموجهة، الحصص الفردية، أو شراء مستوى كامل).'
                  : 'Booking live sessions requires a plan that includes live class credits (Guided Study, Private 1-to-1, or Complete Level).'
                : lang === 'ar'
                ? 'أنهيت استكشاف الدرس المجاني! اختر باقة الاشتراك المناسبة لك لفتح جميع دروس المنهج وحفظ تقدمك والحصول على تقييم المعلم.'
                : 'You have reached paid curriculum content. Choose a subscription plan to unlock every lesson, teacher review, and progress tracking.'}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {displayPlans
              .filter((p) => (upgradePrompt === 'live_class' ? (p.liveCreditsMonthly ?? 0) > 0 : true))
              .map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-xl border border-academy-border bg-white p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-academy-navy">
                      {lang === 'ar' ? plan.nameAr : plan.nameEn}
                    </div>
                    <div className="text-xs text-academy-subtle">
                      {(plan.liveCreditsMonthly ?? 0) > 0
                        ? lang === 'ar'
                          ? `${plan.liveCreditsMonthly} حصص مباشرة شهرياً`
                          : `${plan.liveCreditsMonthly} live classes / mo`
                        : lang === 'ar'
                        ? 'تعلم ذاتي لكل الدروس'
                        : 'Self-paced all lessons'}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-academy-border">
                    <span className="font-mono font-bold text-base text-academy-emerald">
                      ${plan.priceUsd}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setUpgradePrompt(null);
                        setCheckoutPlan(plan);
                      }}
                    >
                      {lang === 'ar' ? 'اختر الباقة' : 'Subscribe'}
                    </Button>
                  </div>
                </div>
              ))}
          </div>

          <div className="pt-2 border-t border-academy-border flex justify-between items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setUpgradePrompt(null);
                setTab('billing');
              }}
            >
              {lang === 'ar' ? 'صفحة الفواتير والباقات' : 'View Billing Page'}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setUpgradePrompt(null)}>
              {t.cancel}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Shared Checkout Modal */}
      <CheckoutModal
        open={checkoutPlan !== null}
        plan={checkoutPlan}
        account={account}
        studentUid={account.uid}
        onClose={() => setCheckoutPlan(null)}
        onCompleted={loadData}
      />

      {/* Sandbox Virtual Classroom */}
      <SandboxClassroomModal
        booking={activeRoom}
        participantName={account.displayName}
        roleLabel="Student"
        onClose={() => setActiveRoom(null)}
      />

      {/* Vocabulary Quick Review Flashcards */}
      <VocabularyReviewModal
        open={vocabOpen}
        onClose={() => setVocabOpen(false)}
        cards={allVocabCards}
      />
    </PortalShell>
  );
}
