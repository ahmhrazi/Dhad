import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '@/src/lib/firebase';
import { emailProvider, paymentProvider, videoProvider, type EmailMessage } from '@/src/lib/adapters';
import {
  SEED_CERTIFICATES,
  SEED_COURSES,
  SEED_LESSONS,
  SEED_PLANS,
  SEED_PROGRAMS,
  SEED_PUBLIC_TEACHERS,
  SEED_TESTIMONIALS,
} from '@/src/data/seedCatalog';
import type {
  AcademyRole,
  AccessScope,
  Assignment,
  AttendanceStatus,
  AuditLog,
  Booking,
  BookingStatus,
  CefrLevel,
  Course,
  Entitlement,
  Enrollment,
  InterfaceLanguage,
  Lesson,
  LessonProgress,
  NotificationItem,
  Order,
  PaymentMethod,
  PaymentSettings,
  PlacementAttempt,
  Plan,
  Program,
  PublicCertificate,
  PublicTeacher,
  RequestableStaffRole,
  RoleRequest,
  StudentProfile,
  SupportTicket,
  Testimonial,
  UserAccount,
} from '@/src/types/academy';
import { CEFR_LEVELS, couponCodes } from '@/src/types/academy';

function genId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function cleanObject<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out as Partial<T>;
}

async function sendEmailSilently(msg: Omit<EmailMessage, 'idToken'>): Promise<void> {
  try {
    const idToken = await auth.currentUser?.getIdToken();
    if (!idToken) return;
    await emailProvider.sendNotificationEmail({ ...msg, idToken });
  } catch {
    // Email delivery is non-blocking so primary workflows never fail
  }
}

export async function sendWelcomeEmail(recipientName: string, lang: InterfaceLanguage): Promise<void> {
  await sendEmailSilently({
    template: 'welcome',
    lang,
    recipientName,
  });
}

/* -------------------- PUBLIC CATALOG (READ) -------------------- */

async function withTransientRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
    if (msg.includes('unavailable') || msg.includes('offline') || msg.includes('network')) {
      await new Promise<void>((resolve) => setTimeout(resolve, 1000));
      return fn();
    }
    throw err;
  }
}

export async function fetchPublicCatalog(isSignedIn: boolean): Promise<{
  programs: Program[];
  courses: Course[];
  lessons: Lesson[];
  teachers: PublicTeacher[];
  plans: Plan[];
  testimonials: Testimonial[];
}> {
  const [programsSnap, coursesSnap, teachersSnap, plansSnap, testimonialsSnap] = await Promise.all([
    withTransientRetry(() => getDocs(query(collection(db, 'programs'), limit(20)))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'programs')
    ),
    withTransientRetry(() => getDocs(query(collection(db, 'courses'), limit(40)))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'courses')
    ),
    withTransientRetry(() => getDocs(query(collection(db, 'public_teachers'), limit(20)))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'public_teachers')
    ),
    withTransientRetry(() => getDocs(query(collection(db, 'plans'), limit(20)))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'plans')
    ),
    withTransientRetry(() =>
      getDocs(query(collection(db, 'testimonials'), where('status', '==', 'published'), limit(12)))
    ).catch(() => null),
  ]);

  const lessonsQuery = isSignedIn
    ? query(collection(db, 'lessons'), limit(60))
    : query(collection(db, 'lessons'), where('isFreePreview', '==', true), limit(20));

  const lessonsSnap = await withTransientRetry(() => getDocs(lessonsQuery)).catch((err) =>
    handleFirestoreError(err, OperationType.LIST, 'lessons')
  );

  const testimonials = testimonialsSnap
    ? (testimonialsSnap.docs.map((d) => d.data() as Testimonial)).sort(
        (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
      )
    : [];

  return {
    programs: programsSnap.docs.map((d) => d.data() as Program),
    courses: coursesSnap.docs.map((d) => d.data() as Course),
    lessons: (lessonsSnap.docs.map((d) => d.data() as Lesson)).sort((a, b) => a.sequence - b.sequence),
    teachers: teachersSnap.docs.map((d) => d.data() as PublicTeacher),
    plans: (plansSnap.docs.map((d) => d.data() as Plan)).sort((a, b) => a.priceUsd - b.priceUsd),
    testimonials,
  };
}

export async function verifyPublicCertificate(code: string): Promise<PublicCertificate | null> {
  const clean = code.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{4,40}$/.test(clean)) return null;
  try {
    const snap = await getDoc(doc(db, 'public_certificates', clean));
    return snap.exists() ? (snap.data() as PublicCertificate) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `public_certificates/${clean}`);
  }
}

/* -------------------- ADMIN CATALOG BOOTSTRAP SEED -------------------- */

export async function initializeAcademyCatalog(actorUid: string): Promise<{ counts: Record<string, number> }> {
  const timestampedEntries: Array<{
    collectionName: 'programs' | 'courses' | 'lessons' | 'testimonials';
    id: string;
    payload: Record<string, unknown>;
  }> = [
    ...SEED_PROGRAMS.map((p) => ({
      collectionName: 'programs' as const,
      id: p.id,
      payload: p as Record<string, unknown>,
    })),
    ...SEED_COURSES.map((c) => ({
      collectionName: 'courses' as const,
      id: c.id,
      payload: c as Record<string, unknown>,
    })),
    ...SEED_LESSONS.map((l) => ({
      collectionName: 'lessons' as const,
      id: l.id,
      payload: l as Record<string, unknown>,
    })),
    ...SEED_TESTIMONIALS.map((t) => ({
      collectionName: 'testimonials' as const,
      id: t.id,
      payload: t as Record<string, unknown>,
    })),
  ];

  const existingFlags = await Promise.all(
    timestampedEntries.map(async (entry) => {
      const ref = doc(db, entry.collectionName, entry.id);
      const snap = await getDoc(ref);
      return { ...entry, ref, exists: snap.exists() };
    })
  ).catch((err) => handleFirestoreError(err, OperationType.GET, 'catalog_seed_preflight'));

  const batch = writeBatch(db);

  for (const entry of existingFlags) {
    if (entry.exists) {
      batch.update(
        entry.ref,
        cleanObject({ ...entry.payload, updatedAt: serverTimestamp() })
      );
    } else {
      batch.set(
        entry.ref,
        cleanObject({ ...entry.payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
      );
    }
  }

  for (const t of SEED_PUBLIC_TEACHERS) {
    batch.set(doc(db, 'public_teachers', t.id), cleanObject({ ...t }));
  }
  for (const pl of SEED_PLANS) {
    batch.set(doc(db, 'plans', pl.id), cleanObject({ ...pl }));
  }
  for (const cert of SEED_CERTIFICATES) {
    batch.set(doc(db, 'public_certificates', cert.verificationCode), cleanObject({ ...cert }));
  }

  const verifiedActorUid = auth.currentUser?.uid || actorUid;
  const logId = genId('log');
  batch.set(doc(db, 'audit_logs', logId), {
    id: logId,
    actorUid: verifiedActorUid,
    action: 'catalog.seed',
    entityType: 'catalog',
    entityId: 'msa_v1',
    summary:
      'Initialized MSA Kids & Adults catalog, lessons, teachers, plans, sample certificate, and testimonials.',
    createdAt: serverTimestamp(),
  });

  await batch.commit().catch((err) => handleFirestoreError(err, OperationType.WRITE, 'catalog_seed'));

  return {
    counts: {
      programs: SEED_PROGRAMS.length,
      courses: SEED_COURSES.length,
      lessons: SEED_LESSONS.length,
      teachers: SEED_PUBLIC_TEACHERS.length,
      plans: SEED_PLANS.length,
      certificates: SEED_CERTIFICATES.length,
      testimonials: SEED_TESTIMONIALS.length,
    },
  };
}

/**
 * Deletes ALL existing programs, courses, and lessons from Firestore,
 * then writes only the clean sample catalog (1 program, 1 unit, 1 sample lesson).
 */
export async function resetCurriculumToSample(
  actorUid: string
): Promise<{ deleted: { programs: number; courses: number; lessons: number }; kept: { programs: number; courses: number; lessons: number } }> {
  const [progSnap, courseSnap, lessonSnap] = await Promise.all([
    getDocs(collection(db, 'programs')),
    getDocs(collection(db, 'courses')),
    getDocs(collection(db, 'lessons')),
  ]).catch((err) => handleFirestoreError(err, OperationType.LIST, 'curriculum_reset_read'));

  const keepProgIds = new Set(SEED_PROGRAMS.map((p) => p.id));
  const keepCourseIds = new Set(SEED_COURSES.map((c) => c.id));
  const keepLessonIds = new Set(SEED_LESSONS.map((l) => l.id));

  const existingProgIds = new Set(progSnap.docs.map((d) => d.id));
  const existingCourseIds = new Set(courseSnap.docs.map((d) => d.id));
  const existingLessonIds = new Set(lessonSnap.docs.map((d) => d.id));

  const deleteRefs: Array<ReturnType<typeof doc>> = [];
  let deletedPrograms = 0;
  let deletedCourses = 0;
  let deletedLessons = 0;

  for (const d of lessonSnap.docs) {
    if (!keepLessonIds.has(d.id)) {
      deleteRefs.push(doc(db, 'lessons', d.id));
      deletedLessons += 1;
    }
  }
  for (const d of courseSnap.docs) {
    if (!keepCourseIds.has(d.id)) {
      deleteRefs.push(doc(db, 'courses', d.id));
      deletedCourses += 1;
    }
  }
  for (const d of progSnap.docs) {
    if (!keepProgIds.has(d.id)) {
      deleteRefs.push(doc(db, 'programs', d.id));
      deletedPrograms += 1;
    }
  }

  // Phase 1: Delete obsolete documents in separate chunked batches
  const CHUNK_SIZE = 400;
  for (let i = 0; i < deleteRefs.length; i += CHUNK_SIZE) {
    const deleteBatch = writeBatch(db);
    for (const ref of deleteRefs.slice(i, i + CHUNK_SIZE)) {
      deleteBatch.delete(ref);
    }
    await deleteBatch.commit().catch((err) => handleFirestoreError(err, OperationType.DELETE, 'curriculum_reset_delete'));
  }

  // Phase 2: Update existing kept docs (preserving createdAt) or create missing ones + audit log
  const upsertBatch = writeBatch(db);

  for (const p of SEED_PROGRAMS) {
    const ref = doc(db, 'programs', p.id);
    if (existingProgIds.has(p.id)) {
      upsertBatch.update(ref, cleanObject({ ...p, updatedAt: serverTimestamp() }));
    } else {
      upsertBatch.set(ref, cleanObject({ ...p, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
    }
  }
  for (const c of SEED_COURSES) {
    const ref = doc(db, 'courses', c.id);
    if (existingCourseIds.has(c.id)) {
      upsertBatch.update(ref, cleanObject({ ...c, updatedAt: serverTimestamp() }));
    } else {
      upsertBatch.set(ref, cleanObject({ ...c, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
    }
  }
  for (const l of SEED_LESSONS) {
    const ref = doc(db, 'lessons', l.id);
    if (existingLessonIds.has(l.id)) {
      upsertBatch.update(ref, cleanObject({ ...l, updatedAt: serverTimestamp() }));
    } else {
      upsertBatch.set(ref, cleanObject({ ...l, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
    }
  }

  const verifiedActorUid = auth.currentUser?.uid || actorUid;
  const logId = genId('log');
  upsertBatch.set(doc(db, 'audit_logs', logId), {
    id: logId,
    actorUid: verifiedActorUid,
    action: 'curriculum.reset',
    entityType: 'catalog',
    entityId: 'sample_only',
    summary: `Reset curriculum: deleted ${deletedPrograms} programs, ${deletedCourses} courses, ${deletedLessons} lessons; kept sample unit & lesson (Letter Group 2, pp. 6–10).`,
    createdAt: serverTimestamp(),
  });

  await upsertBatch.commit().catch((err) => handleFirestoreError(err, OperationType.WRITE, 'curriculum_reset_upsert'));

  return {
    deleted: {
      programs: deletedPrograms,
      courses: deletedCourses,
      lessons: deletedLessons,
    },
    kept: {
      programs: SEED_PROGRAMS.length,
      courses: SEED_COURSES.length,
      lessons: SEED_LESSONS.length,
    },
  };
}

/* -------------------- USER ACCOUNT & ONBOARDING -------------------- */

export async function getUserAccount(uid: string): Promise<UserAccount | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserAccount) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
  }
}

export async function createUserAccount(params: {
  uid: string;
  email: string;
  displayName: string;
  role: 'student' | 'parent' | 'super_admin';
  interfaceLanguage: InterfaceLanguage;
}): Promise<void> {
  const ref = doc(db, 'users', params.uid);
  const payload = {
    uid: params.uid,
    email: params.email.slice(0, 160),
    displayName: (params.displayName || 'Academy Learner').slice(0, 120),
    role: params.role,
    learnerType: 'none',
    interfaceLanguage: params.interfaceLanguage,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    onboardingCompleted: false,
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      return;
    }
    await setDoc(ref, payload);
  } catch (err) {
    // Handle concurrent creation race between tabs/onAuthStateChanged safely
    try {
      const checkAfter = await getDoc(ref);
      if (checkAfter.exists()) {
        return;
      }
    } catch {
      // fall through to original error handler
    }
    handleFirestoreError(err, OperationType.CREATE, `users/${params.uid}`);
  }
}

export async function updateUserOnboarding(
  uid: string,
  updates: {
    displayName: string;
    learnerType: 'adult' | 'child' | 'none';
    interfaceLanguage: InterfaceLanguage;
    nativeLanguage: string;
    timezone: string;
    countryCode?: string;
    learningGoal: string;
    currentLevel: CefrLevel;
    onboardingCompleted: boolean;
    promoteToParent?: boolean;
  }
): Promise<void> {
  const ref = doc(db, 'users', uid);
  await updateDoc(
    ref,
    cleanObject({
      role: updates.promoteToParent && updates.learnerType === 'child' ? 'parent' : undefined,
      displayName: updates.displayName.slice(0, 120),
      learnerType: updates.learnerType,
      interfaceLanguage: updates.interfaceLanguage,
      nativeLanguage: updates.nativeLanguage.slice(0, 60),
      timezone: updates.timezone.slice(0, 80),
      countryCode: updates.countryCode?.slice(0, 10),
      learningGoal: updates.learningGoal.slice(0, 300),
      currentLevel: updates.currentLevel,
      onboardingCompleted: updates.onboardingCompleted,
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`));
}

export async function promoteStudentToParentIfEligible(uid: string): Promise<void> {
  const ref = doc(db, 'users', uid);
  await updateDoc(ref, {
    role: 'parent',
    learnerType: 'child',
    updatedAt: serverTimestamp(),
  }).catch(() => {
    // Non-blocking: admins or existing parents keep their current role unchanged
  });
}

export async function updateUserInterfaceLanguage(uid: string, interfaceLanguage: InterfaceLanguage): Promise<void> {
  await updateDoc(doc(db, 'users', uid), {
    interfaceLanguage,
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`));
}

/* -------------------- STUDENTS & PARENT LINKS -------------------- */

export async function fetchStudentsForUser(uid: string, isAdminView: boolean): Promise<StudentProfile[]> {
  try {
    if (isAdminView) {
      const snap = await getDocs(query(collection(db, 'students'), limit(60)));
      return snap.docs.map((d) => d.data() as StudentProfile);
    }
    const [ownSnap, parentSnap] = await Promise.all([
      getDocs(query(collection(db, 'students'), where('userUid', '==', uid), limit(20))),
      getDocs(query(collection(db, 'students'), where('parentUid', '==', uid), limit(20))),
    ]);
    const map = new Map<string, StudentProfile>();
    ownSnap.docs.forEach((d) => map.set(d.id, d.data() as StudentProfile));
    parentSnap.docs.forEach((d) => map.set(d.id, d.data() as StudentProfile));
    return Array.from(map.values());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'students');
  }
}

export async function fetchAssignedStudentsForTeacher(teacherUid: string, isAdminView: boolean): Promise<StudentProfile[]> {
  try {
    const q = isAdminView
      ? query(collection(db, 'students'), limit(60))
      : query(collection(db, 'students'), where('assignedTeacherUid', '==', teacherUid), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StudentProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'students');
  }
}

export async function createStudentProfile(params: {
  id?: string;
  userUid: string;
  parentUid?: string;
  displayName: string;
  studentType: 'child' | 'adult';
  currentLevel: CefrLevel;
  programId?: string;
  timezone: string;
  nativeLanguage: string;
  learningGoal: string;
  consentStatus: 'granted' | 'pending' | 'not_required';
}): Promise<string> {
  const id = params.id ?? genId('stu');
  const code = `GAA-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const payload = cleanObject({
    id,
    userUid: params.userUid,
    parentUid: params.parentUid,
    studentCode: code,
    displayName: params.displayName.slice(0, 120),
    studentType: params.studentType,
    currentLevel: params.currentLevel,
    programId: params.programId,
    timezone: params.timezone.slice(0, 80),
    nativeLanguage: params.nativeLanguage.slice(0, 60),
    learningGoal: params.learningGoal.slice(0, 300),
    consentStatus: params.consentStatus,
    canManageBilling: params.studentType === 'adult',
    canManageAccount: params.studentType === 'adult',
    canViewProgress: true,
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await setDoc(doc(db, 'students', id), payload).catch((err) =>
    handleFirestoreError(err, OperationType.CREATE, `students/${id}`)
  );
  return id;
}

export async function updateChildConsent(studentId: string, consentStatus: 'granted' | 'pending'): Promise<void> {
  await updateDoc(doc(db, 'students', studentId), {
    consentStatus,
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `students/${studentId}`));
}

export async function assignTeacherToStudent(
  actorUid: string,
  studentId: string,
  teacherUid: string | null
): Promise<void> {
  const normalized = teacherUid?.trim() || '';
  await updateDoc(doc(db, 'students', studentId), {
    assignedTeacherUid: normalized ? normalized : deleteField(),
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `students/${studentId}`));
  await writeAuditLog(
    actorUid,
    'student.assign_teacher',
    'student',
    studentId,
    normalized ? `Assigned teacher ${normalized}` : 'Unassigned teacher'
  );
}

/* -------------------- ENROLLMENTS & LESSON PROGRESS -------------------- */

export async function fetchEnrollments(uid: string, isAdminView: boolean): Promise<Enrollment[]> {
  try {
    const q = isAdminView
      ? query(collection(db, 'enrollments'), limit(80))
      : query(collection(db, 'enrollments'), where('studentUid', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Enrollment);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'enrollments');
  }
}

export async function enrollInCourse(params: {
  studentUid: string;
  programId: string;
  courseId: string;
  curriculumVersion: number;
  levelCode: CefrLevel;
}): Promise<string> {
  const safeCourseId = params.courseId.replace(/[^a-zA-Z0-9_-]/g, '');
  const safeProgramId = params.programId.replace(/[^a-zA-Z0-9_-]/g, '');
  const safeVersion = Math.max(1, Math.min(1000, Math.round(Number(params.curriculumVersion) || 1)));
  const safeLevel: CefrLevel = CEFR_LEVELS.includes(params.levelCode) ? params.levelCode : 'A1';
  const id = `enr_${params.studentUid.slice(0, 10)}_${safeCourseId}`.slice(0, 128);
  const ref = doc(db, 'enrollments', id);

  await runTransaction(db, async (tx) => {
    const existing = await tx.get(ref);
    if (existing.exists()) return;
    tx.set(ref, {
      id,
      studentUid: params.studentUid,
      programId: safeProgramId,
      courseId: safeCourseId,
      curriculumVersion: safeVersion,
      levelCode: safeLevel,
      status: 'active',
      progressPercent: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `enrollments/${id}`));

  return id;
}

export async function fetchLessonProgress(uid: string): Promise<LessonProgress[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'lesson_progress'), where('studentUid', '==', uid), limit(100))
    );
    return snap.docs.map((d) => d.data() as LessonProgress);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'lesson_progress');
  }
}

export async function recordLessonProgress(params: {
  studentUid: string;
  courseId: string;
  lessonId: string;
  curriculumVersion: number;
  score: number;
  passed: boolean;
  totalLessonsInCourse: number;
}): Promise<void> {
  const id = `prog_${params.studentUid.slice(0, 10)}_${params.lessonId}`;
  const ref = doc(db, 'lesson_progress', id);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    const prev = snap.data() as LessonProgress;
    const nextStatus = prev.status === 'completed' || params.passed ? 'completed' : 'in_progress';
    await updateDoc(ref, {
      status: nextStatus,
      bestScore: Math.max(prev.bestScore, Math.round(params.score)),
      attemptsCount: prev.attemptsCount + 1,
      updatedAt: serverTimestamp(),
    }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `lesson_progress/${id}`));
  } else {
    await setDoc(ref, {
      id,
      studentUid: params.studentUid,
      courseId: params.courseId,
      lessonId: params.lessonId,
      curriculumVersion: params.curriculumVersion,
      status: params.passed ? 'completed' : 'in_progress',
      bestScore: Math.round(params.score),
      attemptsCount: 1,
      updatedAt: serverTimestamp(),
    }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `lesson_progress/${id}`));
  }

  // Recompute enrollment progress percent
  const enrId = `enr_${params.studentUid.slice(0, 10)}_${params.courseId}`;
  const enrRef = doc(db, 'enrollments', enrId);
  const enrSnap = await getDoc(enrRef);
  if (enrSnap.exists()) {
    const courseProgressSnap = await getDocs(
      query(
        collection(db, 'lesson_progress'),
        where('studentUid', '==', params.studentUid),
        where('courseId', '==', params.courseId),
        limit(50)
      )
    );
    const completedCount = courseProgressSnap.docs.filter(
      (d) => (d.data() as LessonProgress).status === 'completed'
    ).length;
    const denom = Math.max(1, params.totalLessonsInCourse);
    const pct = Math.min(100, Math.round((completedCount / denom) * 100));
    await updateDoc(enrRef, {
      progressPercent: pct,
      status: pct === 100 ? 'completed' : 'active',
      updatedAt: serverTimestamp(),
    }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `enrollments/${enrId}`));
  }
}

/* -------------------- PLACEMENT ATTEMPTS -------------------- */

export async function savePlacementAttempt(params: {
  studentUid: string;
  scorePercent: number;
  recommendedLevel: CefrLevel;
  correctCount: number;
  totalCount: number;
}): Promise<string> {
  const id = genId('plc');
  await setDoc(doc(db, 'placement_attempts', id), {
    id,
    studentUid: params.studentUid,
    scorePercent: Math.round(params.scorePercent),
    recommendedLevel: params.recommendedLevel,
    correctCount: params.correctCount,
    totalCount: params.totalCount,
    createdAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `placement_attempts/${id}`));
  return id;
}

export async function fetchPlacementAttempts(uid: string): Promise<PlacementAttempt[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'placement_attempts'), where('studentUid', '==', uid), limit(20))
    );
    return snap.docs.map((d) => d.data() as PlacementAttempt);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'placement_attempts');
  }
}

/* -------------------- ASSIGNMENTS -------------------- */

export async function fetchAssignments(uid: string, role: 'student' | 'teacher' | 'admin'): Promise<Assignment[]> {
  try {
    let q;
    if (role === 'admin') {
      q = query(collection(db, 'assignments'), limit(60));
    } else if (role === 'teacher') {
      q = query(collection(db, 'assignments'), where('teacherUid', '==', uid), limit(40));
    } else {
      q = query(collection(db, 'assignments'), where('studentUid', '==', uid), limit(40));
    }
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Assignment);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'assignments');
  }
}

export async function createAssignment(params: {
  studentUid: string;
  teacherUid: string;
  lessonId?: string;
  titleEn: string;
  titleAr?: string;
  instructions: string;
  dueAt: string;
}): Promise<string> {
  const id = genId('asg');
  await setDoc(
    doc(db, 'assignments', id),
    cleanObject({
      id,
      studentUid: params.studentUid,
      teacherUid: params.teacherUid,
      lessonId: params.lessonId,
      titleEn: params.titleEn.slice(0, 160),
      titleAr: params.titleAr?.slice(0, 160),
      instructions: params.instructions.slice(0, 1500),
      dueAt: params.dueAt.slice(0, 40),
      status: 'assigned',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.CREATE, `assignments/${id}`));
  return id;
}

export async function submitAssignment(
  assignmentId: string,
  submissionText: string,
  attachment?: { assetId?: string; url?: string; name?: string; mimeType?: string }
): Promise<void> {
  await updateDoc(
    doc(db, 'assignments', assignmentId),
    cleanObject({
      status: 'submitted',
      submissionText: submissionText.slice(0, 3000),
      attachmentAssetId: attachment?.assetId ? attachment.assetId.slice(0, 128) : undefined,
      attachmentUrl: attachment?.url ? attachment.url.slice(0, 600) : undefined,
      attachmentName: attachment?.name ? attachment.name.slice(0, 120) : undefined,
      attachmentMime: attachment?.mimeType ? attachment.mimeType.slice(0, 80) : undefined,
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `assignments/${assignmentId}`));
}

export async function gradeAssignment(
  assignmentId: string,
  grade: number,
  teacherFeedback: string
): Promise<void> {
  await updateDoc(doc(db, 'assignments', assignmentId), {
    status: 'graded',
    grade: Math.max(0, Math.min(100, Math.round(grade))),
    teacherFeedback: teacherFeedback.slice(0, 1500),
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `assignments/${assignmentId}`));
}

/* -------------------- BOOKINGS & LIVE CLASSES -------------------- */

export async function fetchBookings(uid: string, role: 'student' | 'teacher' | 'admin'): Promise<Booking[]> {
  try {
    let q;
    if (role === 'admin') {
      q = query(collection(db, 'bookings'), limit(80));
    } else if (role === 'teacher') {
      q = query(collection(db, 'bookings'), where('teacherUid', '==', uid), limit(50));
    } else {
      q = query(collection(db, 'bookings'), where('studentUid', '==', uid), limit(50));
    }
    const snap = await getDocs(q);
    return (snap.docs.map((d) => d.data() as Booking)).sort((a, b) =>
      a.startAtIso.localeCompare(b.startAtIso)
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'bookings');
  }
}

export async function createBooking(params: {
  studentUid: string;
  studentName: string;
  teacherUid: string;
  teacherName: string;
  courseId?: string;
  lessonTitle: string;
  bookingType: 'one_to_one' | 'group';
  startAtIso: string;
  durationMinutes: number;
}): Promise<string> {
  const startMs = new Date(params.startAtIso).getTime();
  if (Number.isNaN(startMs) || startMs <= Date.now()) {
    throw new Error('Cannot book a session in the past.');
  }
  const endAtIso = new Date(startMs + params.durationMinutes * 60_000).toISOString();
  const slotKey = `${params.teacherUid}_${params.startAtIso.replace(/[^a-zA-Z0-9]/g, '')}`;

  // Conflict check against existing student bookings
  const existingSnap = await getDocs(
    query(collection(db, 'bookings'), where('studentUid', '==', params.studentUid), limit(40))
  );
  const conflict = existingSnap.docs.some((d) => {
    const b = d.data() as Booking;
    if (b.status === 'cancelled' || b.status === 'completed') return false;
    return b.startAtIso === params.startAtIso;
  });
  if (conflict) {
    throw new Error('Schedule conflict: you already have an active booking for this time slot.');
  }

  const id = genId('bkg');
  const meeting = videoProvider.createMeeting(id, params.lessonTitle);

  await setDoc(
    doc(db, 'bookings', id),
    cleanObject({
      id,
      studentUid: params.studentUid,
      studentName: params.studentName.slice(0, 120),
      teacherUid: params.teacherUid,
      teacherName: params.teacherName.slice(0, 120),
      courseId: params.courseId,
      lessonTitle: params.lessonTitle.slice(0, 160),
      bookingType: params.bookingType,
      groupCapacity: params.bookingType === 'group' ? 6 : 1,
      groupCount: 1,
      slotKey,
      startAtIso: params.startAtIso,
      endAtIso,
      durationMinutes: params.durationMinutes,
      status: 'confirmed',
      attendanceStatus: 'unmarked',
      sessionRoomCode: meeting.roomCode,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.CREATE, `bookings/${id}`));

  void sendEmailSilently({
    template: 'booking_confirmed',
    lang: 'ar',
    recipientName: params.studentName,
    lessonTitle: params.lessonTitle,
    teacherName: params.teacherName,
    startAtIso: params.startAtIso,
    roomUrl: videoProvider.generateJoinUrl(meeting.roomCode, params.studentName),
  });

  await createNotification({
    recipientUid: params.studentUid,
    titleEn: `Live class confirmed: ${params.lessonTitle}`,
    titleAr: `تم تأكيد الحصة المباشرة: ${params.lessonTitle}`,
    bodyEn: `Teacher: ${params.teacherName} · Room ${meeting.roomCode}`,
    bodyAr: `المعلم: ${params.teacherName} · قاعة ${meeting.roomCode}`,
    category: 'class',
  });

  return id;
}

export async function cancelBooking(bookingId: string): Promise<void> {
  await updateDoc(doc(db, 'bookings', bookingId), {
    status: 'cancelled',
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `bookings/${bookingId}`));
}

export async function submitLessonReport(params: {
  bookingId: string;
  status: BookingStatus;
  attendanceStatus: AttendanceStatus;
  lessonSummary: string;
  recommendations: string;
}): Promise<void> {
  await updateDoc(doc(db, 'bookings', params.bookingId), {
    status: params.status,
    attendanceStatus: params.attendanceStatus,
    lessonSummary: params.lessonSummary.slice(0, 1500),
    recommendations: params.recommendations.slice(0, 800),
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `bookings/${params.bookingId}`));
}

/* -------------------- COMMERCE: ORDERS & ENTITLEMENTS (SANDBOX) -------------------- */

export async function fetchOrders(uid: string, isAdminView: boolean): Promise<Order[]> {
  try {
    const q = isAdminView
      ? query(collection(db, 'orders'), limit(60))
      : query(collection(db, 'orders'), where('buyerUid', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Order);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'orders');
  }
}

export async function fetchEntitlements(uid: string, isAdminView: boolean): Promise<Entitlement[]> {
  try {
    const q = isAdminView
      ? query(collection(db, 'entitlements'), limit(60))
      : query(collection(db, 'entitlements'), where('buyerUid', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Entitlement);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'entitlements');
  }
}

function mapPlanToScope(planCode: string): AccessScope {
  switch (planCode) {
    case 'SELF_PACED':
      return 'self_paced';
    case 'GUIDED_PRO':
      return 'guided';
    case 'PRIVATE_LIVE':
      return 'private_live';
    case 'FULL_MSA_PROG':
      return 'full_program';
    default:
      return 'self_paced';
  }
}

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  id: 'default',
  bankTransferEnabled: true,
  bankName: '',
  accountHolder: '',
  ibanOrAccount: '',
  walletNote: '',
  onlineEnabled: true,
  onlineGatewayLabel: 'tbd',
  sandboxFallbackEnabled: true,
  updatedAt: null,
};

export async function fetchPaymentSettings(): Promise<PaymentSettings> {
  try {
    const snap = await getDoc(doc(db, 'payment_settings', 'default'));
    if (!snap.exists()) return DEFAULT_PAYMENT_SETTINGS;
    return {
      ...DEFAULT_PAYMENT_SETTINGS,
      ...(snap.data() as Partial<PaymentSettings>),
      id: 'default',
    };
  } catch {
    return DEFAULT_PAYMENT_SETTINGS;
  }
}

export async function savePaymentSettingsAdmin(
  actorUid: string,
  settings: Omit<PaymentSettings, 'id' | 'updatedAt'>
): Promise<void> {
  const payload = cleanObject({
    id: 'default',
    bankTransferEnabled: Boolean(settings.bankTransferEnabled),
    bankName: settings.bankName?.trim().slice(0, 120) || '',
    accountHolder: settings.accountHolder?.trim().slice(0, 120) || '',
    ibanOrAccount: settings.ibanOrAccount?.trim().slice(0, 80) || '',
    walletNote: settings.walletNote?.trim().slice(0, 300) || '',
    onlineEnabled: Boolean(settings.onlineEnabled),
    onlineGatewayLabel: settings.onlineGatewayLabel || 'tbd',
    sandboxFallbackEnabled: Boolean(settings.sandboxFallbackEnabled),
    updatedAt: serverTimestamp(),
  });
  await setDoc(doc(db, 'payment_settings', 'default'), payload).catch((err) =>
    handleFirestoreError(err, OperationType.WRITE, 'payment_settings/default')
  );
  await writeAuditLog(
    actorUid,
    'payment_settings.update',
    'payment_settings',
    'default',
    `Updated payment settings (online=${settings.onlineEnabled}, bank=${settings.bankTransferEnabled}, sandbox=${settings.sandboxFallbackEnabled})`
  );
}

function computeOrderTotals(plan: Plan, couponCode?: string) {
  const cleanCoupon = couponCode?.trim().toUpperCase() || '';
  const discountRate = cleanCoupon && couponCodes[cleanCoupon] ? couponCodes[cleanCoupon] : 0;
  const subtotalUsd = plan.priceUsd;
  const discountUsd = Number((subtotalUsd * discountRate).toFixed(2));
  const totalUsd = Number(Math.max(0, subtotalUsd - discountUsd).toFixed(2));
  return {
    cleanCoupon,
    discountRate,
    subtotalUsd,
    discountUsd,
    totalUsd,
  };
}

export async function createPendingOrder(params: {
  buyerUid: string;
  buyerEmail?: string;
  buyerName?: string;
  studentUid: string;
  plan: Plan;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  provider: NonNullable<Order['provider']>;
  paymentRef?: string;
}): Promise<{ orderId: string; orderNumber: string; totalUsd: number }> {
  const { cleanCoupon, discountRate, subtotalUsd, discountUsd, totalUsd } = computeOrderTotals(
    params.plan,
    params.couponCode
  );
  const orderId = genId('ord');
  const idempotencyKey = `idk_${params.buyerUid.slice(0, 8)}_${params.plan.id}_${Date.now()}`;
  const orderNumber = `INV-${Date.now().toString().slice(-6)}`;

  await setDoc(
    doc(db, 'orders', orderId),
    cleanObject({
      id: orderId,
      orderNumber,
      buyerUid: params.buyerUid,
      buyerEmail: params.buyerEmail?.trim().slice(0, 160) || undefined,
      buyerName: params.buyerName?.trim().slice(0, 120) || undefined,
      studentUid: params.studentUid,
      planId: params.plan.id,
      planName: params.plan.nameEn.slice(0, 120),
      subtotalUsd,
      discountUsd,
      totalUsd,
      couponCode: discountRate > 0 ? cleanCoupon : undefined,
      currency: params.plan.currency || 'USD',
      provider: params.provider,
      paymentMethod: params.paymentMethod,
      paymentRef: params.paymentRef?.trim().slice(0, 120) || undefined,
      idempotencyKey,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`));

  return { orderId, orderNumber, totalUsd };
}

export async function attachOrderPaymentDetails(
  orderId: string,
  details: {
    paymentRef?: string;
    receiptAssetId?: string;
    receiptName?: string;
    receiptMime?: string;
  }
): Promise<void> {
  await updateDoc(
    doc(db, 'orders', orderId),
    cleanObject({
      paymentRef: details.paymentRef?.trim().slice(0, 120) || undefined,
      receiptAssetId: details.receiptAssetId || undefined,
      receiptName: details.receiptName?.trim().slice(0, 120) || undefined,
      receiptMime: details.receiptMime?.trim().slice(0, 80) || undefined,
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`));
}

export async function notifyBankTransferSubmitted(params: {
  buyerUid: string;
  buyerName?: string;
  plan: Plan;
  orderNumber: string;
  totalUsd: number;
  paymentRef?: string;
}): Promise<void> {
  void sendEmailSilently({
    template: 'receipt',
    lang: 'ar',
    recipientName: params.buyerName || auth.currentUser?.displayName || undefined,
    planName: params.plan.nameAr || params.plan.nameEn,
    orderNumber: params.orderNumber,
    totalUsd: params.totalUsd,
    paymentMethod: 'bank_transfer',
    paymentRef: params.paymentRef,
  });

  await createNotification({
    recipientUid: params.buyerUid,
    titleEn: `Bank transfer submitted: ${params.orderNumber}`,
    titleAr: `تم استلام طلب التحويل: ${params.orderNumber}`,
    bodyEn: `${params.plan.nameEn} · $${params.totalUsd.toFixed(2)} USD — pending finance verification.`,
    bodyAr: `${params.plan.nameAr} · $${params.totalUsd.toFixed(2)} — قيد مراجعة الإدارة المالية.`,
    category: 'billing',
  });
}

export async function runSandboxCheckout(params: {
  buyerUid: string;
  buyerEmail?: string;
  buyerName?: string;
  studentUid: string;
  plan: Plan;
  couponCode?: string;
}): Promise<{ orderId: string; entitlementId: string; transactionRef: string; totalUsd: number }> {
  const { orderId, orderNumber, totalUsd } = await createPendingOrder({
    buyerUid: params.buyerUid,
    buyerEmail: params.buyerEmail || auth.currentUser?.email || undefined,
    buyerName: params.buyerName || auth.currentUser?.displayName || undefined,
    studentUid: params.studentUid,
    plan: params.plan,
    couponCode: params.couponCode,
    paymentMethod: 'sandbox',
    provider: 'sandbox_adapter',
  });

  const payment = await paymentProvider.confirmSandboxPayment(orderId, totalUsd);

  await updateDoc(doc(db, 'orders', orderId), {
    status: 'paid',
    provider: payment.provider,
    paymentRef: payment.transactionRef,
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`));

  const entitlementId = `ent_${orderId}`;
  await setDoc(doc(db, 'entitlements', entitlementId), {
    id: entitlementId,
    studentUid: params.studentUid,
    buyerUid: params.buyerUid,
    orderId,
    planId: params.plan.id,
    planCode: params.plan.code,
    accessScope: mapPlanToScope(params.plan.code),
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `entitlements/${entitlementId}`));

  void sendEmailSilently({
    template: 'receipt',
    lang: 'ar',
    recipientName: params.buyerName || auth.currentUser?.displayName || undefined,
    planName: params.plan.nameAr || params.plan.nameEn,
    orderNumber,
    totalUsd,
    paymentMethod: 'sandbox',
    paymentRef: payment.transactionRef,
  });

  await createNotification({
    recipientUid: params.buyerUid,
    titleEn: `Sandbox checkout completed: ${params.plan.nameEn}`,
    titleAr: `اكتمل الطلب التجريبي: ${params.plan.nameAr}`,
    bodyEn: `Ref ${payment.transactionRef} · Total $${totalUsd.toFixed(2)} USD (Sandbox — no real charge).`,
    bodyAr: `مرجع ${payment.transactionRef} · الإجمالي $${totalUsd.toFixed(2)} (تجريبي).`,
    category: 'billing',
  });

  return { orderId, entitlementId, transactionRef: payment.transactionRef, totalUsd };
}

export async function reviewOrderAdmin(params: {
  actorUid: string;
  order: Order;
  decision: 'approved' | 'rejected';
  adminNote?: string;
  planCode?: string;
}): Promise<void> {
  const { actorUid, order, decision } = params;
  const note = params.adminNote?.trim().slice(0, 400) || undefined;

  if (decision === 'approved') {
    await updateDoc(
      doc(db, 'orders', order.id),
      cleanObject({
        status: 'paid',
        gatewayVerified: order.paymentMethod === 'online_card' ? true : order.gatewayVerified,
        adminNote: note,
        updatedAt: serverTimestamp(),
      })
    ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`));

    const entitlementId = `ent_${order.id}`;
    const resolvedPlanCode = params.planCode || 'SELF_PACED';
    await setDoc(doc(db, 'entitlements', entitlementId), {
      id: entitlementId,
      studentUid: order.studentUid,
      buyerUid: order.buyerUid,
      orderId: order.id,
      planId: order.planId,
      planCode: resolvedPlanCode,
      accessScope: mapPlanToScope(resolvedPlanCode),
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `entitlements/${entitlementId}`));

    await createNotification({
      recipientUid: order.buyerUid,
      titleEn: `Payment approved: ${order.orderNumber}`,
      titleAr: `تم اعتماد الدفع وتفعيل الاشتراك: ${order.orderNumber}`,
      bodyEn: note || `${order.planName || order.planId} is now active.`,
      bodyAr: note || `تم تفعيل باقة ${order.planName || order.planId} بنجاح.`,
      category: 'billing',
    });

    if (order.buyerEmail) {
      void sendEmailSilently({
        template: 'payment_status',
        lang: 'ar',
        recipientEmail: order.buyerEmail,
        recipientName: order.buyerName,
        planName: order.planName || order.planId,
        orderNumber: order.orderNumber,
        totalUsd: order.totalUsd,
        decision: 'approved',
        adminNote: note,
      });
    }

    await writeAuditLog(
      actorUid,
      'order.approve',
      'order',
      order.id,
      `Approved order ${order.orderNumber} ($${order.totalUsd.toFixed(2)}) and activated entitlement ${entitlementId}`
    );
  } else {
    await updateDoc(
      doc(db, 'orders', order.id),
      cleanObject({
        status: 'cancelled',
        adminNote: note,
        updatedAt: serverTimestamp(),
      })
    ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`));

    await createNotification({
      recipientUid: order.buyerUid,
      titleEn: `Payment update: ${order.orderNumber}`,
      titleAr: `تعذر تأكيد طلب الدفع: ${order.orderNumber}`,
      bodyEn: note || 'Please review your payment details or contact support.',
      bodyAr: note || 'يرجى التحقق من بيانات الحوالة أو التواصل مع الدعم.',
      category: 'billing',
    });

    if (order.buyerEmail) {
      void sendEmailSilently({
        template: 'payment_status',
        lang: 'ar',
        recipientEmail: order.buyerEmail,
        recipientName: order.buyerName,
        planName: order.planName || order.planId,
        orderNumber: order.orderNumber,
        totalUsd: order.totalUsd,
        decision: 'rejected',
        adminNote: note,
      });
    }

    await writeAuditLog(
      actorUid,
      'order.reject',
      'order',
      order.id,
      `Rejected order ${order.orderNumber}${note ? `: ${note}` : ''}`
    );
  }
}

export async function refundOrderAdmin(actorUid: string, orderId: string, entitlementId?: string): Promise<void> {
  await updateDoc(doc(db, 'orders', orderId), {
    status: 'refunded',
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`));
  if (entitlementId) {
    await updateDoc(doc(db, 'entitlements', entitlementId), {
      status: 'revoked',
      updatedAt: serverTimestamp(),
    }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `entitlements/${entitlementId}`));
  }
  await writeAuditLog(actorUid, 'order.refund', 'order', orderId, `Refunded order ${orderId}`);
}

/* -------------------- NOTIFICATIONS -------------------- */

export async function createNotification(params: {
  recipientUid: string;
  titleEn: string;
  titleAr?: string;
  bodyEn?: string;
  bodyAr?: string;
  category: NotificationItem['category'];
}): Promise<void> {
  const id = genId('ntf');
  await setDoc(
    doc(db, 'notifications', id),
    cleanObject({
      id,
      recipientUid: params.recipientUid,
      titleEn: params.titleEn.slice(0, 140),
      titleAr: params.titleAr?.slice(0, 140),
      bodyEn: params.bodyEn?.slice(0, 400),
      bodyAr: params.bodyAr?.slice(0, 400),
      category: params.category,
      read: false,
      createdAt: serverTimestamp(),
    })
  ).catch(() => {
    // Non-blocking notification failure should not break primary flow
  });
}

export async function fetchNotifications(uid: string): Promise<NotificationItem[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'notifications'), where('recipientUid', '==', uid), limit(30))
    );
    return (snap.docs.map((d) => d.data() as NotificationItem)).sort((a, b) => {
      const am = a.createdAt?.toMillis?.() ?? 0;
      const bm = b.createdAt?.toMillis?.() ?? 0;
      return bm - am;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'notifications');
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  await updateDoc(doc(db, 'notifications', id), { read: true }).catch((err) =>
    handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`)
  );
}

/* -------------------- ADMIN: USERS, CURRICULUM, CERTIFICATES, AUDIT -------------------- */

export async function fetchAllUsersAdmin(): Promise<UserAccount[]> {
  const snap = await getDocs(query(collection(db, 'users'), limit(80))).catch((err) =>
    handleFirestoreError(err, OperationType.LIST, 'users')
  );
  return snap.docs.map((d) => d.data() as UserAccount);
}

export async function updateUserRoleAdmin(
  actorUid: string,
  targetUid: string,
  role: AcademyRole,
  syncAdminRegistry = false
): Promise<void> {
  await updateDoc(doc(db, 'users', targetUid), {
    role,
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`));
  if (syncAdminRegistry) {
    const adminRef = doc(db, 'admins', targetUid);
    if (role === 'admin' || role === 'super_admin') {
      await setDoc(adminRef, {
        uid: targetUid,
        role,
        updatedBy: actorUid,
        updatedAt: serverTimestamp(),
      }).catch(() => {
        // Non-blocking: only the bootstrapped admin can write /admins
      });
    } else {
      await deleteDoc(adminRef).catch(() => {
        // Non-blocking: doc may not exist or caller is not bootstrapped admin
      });
    }
  }
  await writeAuditLog(actorUid, 'user.role_change', 'user', targetUid, `Changed role to ${role}`);
}

export async function createProgramAdmin(
  actorUid: string,
  data: {
    titleEn: string;
    titleAr: string;
    descriptionEn: string;
    descriptionAr: string;
    targetAgeGroup: 'kids' | 'adults' | 'all';
    trackCode: string;
    levels?: string[];
    estimatedWeeks: number;
    priceUsd: number;
    status?: 'published' | 'draft' | 'archived';
  }
): Promise<string> {
  const id = genId('prog');
  const slugBase = data.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const slug = (slugBase || id).slice(0, 80);
  await setDoc(doc(db, 'programs', id), {
    id,
    slug,
    titleEn: data.titleEn.slice(0, 140),
    titleAr: data.titleAr.slice(0, 140),
    descriptionEn: data.descriptionEn.slice(0, 600),
    descriptionAr: data.descriptionAr.slice(0, 600),
    targetAgeGroup: data.targetAgeGroup,
    trackCode: data.trackCode.slice(0, 40),
    levels: data.levels && data.levels.length > 0 ? data.levels.slice(0, 10) : ['Pre-A1', 'A1', 'A2'],
    estimatedWeeks: data.estimatedWeeks,
    priceUsd: data.priceUsd,
    status: data.status || 'published',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `programs/${id}`));
  await writeAuditLog(actorUid, 'program.create', 'program', id, `Created program ${data.titleEn}`);
  return id;
}

export async function updateProgramAdmin(
  actorUid: string,
  programId: string,
  data: Partial<{
    titleEn: string;
    titleAr: string;
    descriptionEn: string;
    descriptionAr: string;
    targetAgeGroup: 'kids' | 'adults' | 'all';
    trackCode: string;
    levels: string[];
    estimatedWeeks: number;
    priceUsd: number;
    status: 'published' | 'draft' | 'archived';
  }>
): Promise<void> {
  await updateDoc(
    doc(db, 'programs', programId),
    cleanObject({
      titleEn: data.titleEn?.slice(0, 140),
      titleAr: data.titleAr?.slice(0, 140),
      descriptionEn: data.descriptionEn?.slice(0, 600),
      descriptionAr: data.descriptionAr?.slice(0, 600),
      targetAgeGroup: data.targetAgeGroup,
      trackCode: data.trackCode?.slice(0, 40),
      levels: data.levels?.slice(0, 10),
      estimatedWeeks: data.estimatedWeeks,
      priceUsd: data.priceUsd,
      status: data.status,
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `programs/${programId}`));
  await writeAuditLog(actorUid, 'program.update', 'program', programId, `Updated program ${data.titleEn || programId}`);
}

export async function deleteProgramAdmin(actorUid: string, programId: string, label: string): Promise<void> {
  await deleteDoc(doc(db, 'programs', programId)).catch((err) =>
    handleFirestoreError(err, OperationType.DELETE, `programs/${programId}`)
  );
  await writeAuditLog(actorUid, 'program.delete', 'program', programId, `Deleted program ${label}`);
}

/* ---- Courses CRUD ---- */

export async function createCourseAdmin(
  actorUid: string,
  data: {
    programId: string;
    levelCode: CefrLevel;
    titleEn: string;
    titleAr: string;
    summaryEn?: string;
    summaryAr?: string;
    curriculumVersion: number;
    estimatedHours?: number;
    status: 'published' | 'draft' | 'archived';
  }
): Promise<string> {
  const id = genId('crs');
  await setDoc(
    doc(db, 'courses', id),
    cleanObject({
      id,
      programId: data.programId,
      levelCode: data.levelCode,
      titleEn: data.titleEn.slice(0, 160),
      titleAr: data.titleAr.slice(0, 160),
      summaryEn: data.summaryEn ? data.summaryEn.slice(0, 500) : undefined,
      summaryAr: data.summaryAr ? data.summaryAr.slice(0, 500) : undefined,
      curriculumVersion: Math.max(1, Math.round(data.curriculumVersion)),
      estimatedHours: data.estimatedHours ?? 16,
      lessonCount: 0,
      status: data.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.CREATE, `courses/${id}`));
  await writeAuditLog(actorUid, 'course.create', 'course', id, `Created course ${data.titleEn}`);
  return id;
}

export async function updateCourseAdmin(
  actorUid: string,
  courseId: string,
  data: Partial<{
    programId: string;
    levelCode: CefrLevel;
    titleEn: string;
    titleAr: string;
    summaryEn: string;
    summaryAr: string;
    curriculumVersion: number;
    estimatedHours: number;
    status: 'published' | 'draft' | 'archived';
  }>
): Promise<void> {
  await updateDoc(
    doc(db, 'courses', courseId),
    cleanObject({
      programId: data.programId,
      levelCode: data.levelCode,
      titleEn: data.titleEn?.slice(0, 160),
      titleAr: data.titleAr?.slice(0, 160),
      summaryEn: data.summaryEn !== undefined ? data.summaryEn.slice(0, 500) : undefined,
      summaryAr: data.summaryAr !== undefined ? data.summaryAr.slice(0, 500) : undefined,
      curriculumVersion: data.curriculumVersion !== undefined ? Math.max(1, Math.round(data.curriculumVersion)) : undefined,
      estimatedHours: data.estimatedHours,
      status: data.status,
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `courses/${courseId}`));
  await writeAuditLog(actorUid, 'course.update', 'course', courseId, `Updated course ${data.titleEn || courseId}`);
}

export async function deleteCourseAdmin(actorUid: string, courseId: string, label: string): Promise<void> {
  await deleteDoc(doc(db, 'courses', courseId)).catch((err) =>
    handleFirestoreError(err, OperationType.DELETE, `courses/${courseId}`)
  );
  await writeAuditLog(actorUid, 'course.delete', 'course', courseId, `Deleted course ${label}`);
}

/* ---- Lessons CRUD ---- */

export async function createLessonAdmin(
  actorUid: string,
  data: {
    courseId: string;
    moduleTitleEn?: string;
    moduleTitleAr?: string;
    sequence: number;
    titleEn: string;
    titleAr: string;
    levelCode: CefrLevel;
    curriculumVersion: number;
    estimatedMinutes?: number;
    arabicPassage?: string;
    transliteration?: string;
    englishExplanation?: string;
    isFreePreview?: boolean;
    status: 'published' | 'draft' | 'archived';
  }
): Promise<string> {
  const id = genId('les');
  await setDoc(
    doc(db, 'lessons', id),
    cleanObject({
      id,
      courseId: data.courseId,
      moduleTitleEn: data.moduleTitleEn ? data.moduleTitleEn.slice(0, 140) : undefined,
      moduleTitleAr: data.moduleTitleAr ? data.moduleTitleAr.slice(0, 140) : undefined,
      sequence: Math.max(1, Math.min(500, Math.round(data.sequence))),
      titleEn: data.titleEn.slice(0, 160),
      titleAr: data.titleAr.slice(0, 160),
      levelCode: data.levelCode,
      curriculumVersion: Math.max(1, Math.round(data.curriculumVersion)),
      estimatedMinutes: data.estimatedMinutes ? Math.max(1, Math.min(300, Math.round(data.estimatedMinutes))) : 15,
      arabicPassage: data.arabicPassage ? data.arabicPassage.slice(0, 2000) : undefined,
      transliteration: data.transliteration ? data.transliteration.slice(0, 1500) : undefined,
      englishExplanation: data.englishExplanation ? data.englishExplanation.slice(0, 2000) : undefined,
      isFreePreview: Boolean(data.isFreePreview),
      status: data.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.CREATE, `lessons/${id}`));
  await writeAuditLog(actorUid, 'lesson.create', 'lesson', id, `Created lesson ${data.titleEn}`);
  return id;
}

export async function updateLessonAdmin(
  actorUid: string,
  lessonId: string,
  data: Partial<{
    courseId: string;
    moduleTitleEn: string;
    moduleTitleAr: string;
    sequence: number;
    titleEn: string;
    titleAr: string;
    levelCode: CefrLevel;
    curriculumVersion: number;
    estimatedMinutes: number;
    arabicPassage: string;
    transliteration: string;
    englishExplanation: string;
    isFreePreview: boolean;
    status: 'published' | 'draft' | 'archived';
  }>
): Promise<void> {
  await updateDoc(
    doc(db, 'lessons', lessonId),
    cleanObject({
      courseId: data.courseId,
      moduleTitleEn: data.moduleTitleEn !== undefined ? data.moduleTitleEn.slice(0, 140) : undefined,
      moduleTitleAr: data.moduleTitleAr !== undefined ? data.moduleTitleAr.slice(0, 140) : undefined,
      sequence: data.sequence !== undefined ? Math.max(1, Math.min(500, Math.round(data.sequence))) : undefined,
      titleEn: data.titleEn?.slice(0, 160),
      titleAr: data.titleAr?.slice(0, 160),
      levelCode: data.levelCode,
      curriculumVersion: data.curriculumVersion !== undefined ? Math.max(1, Math.round(data.curriculumVersion)) : undefined,
      estimatedMinutes: data.estimatedMinutes !== undefined ? Math.max(1, Math.min(300, Math.round(data.estimatedMinutes))) : undefined,
      arabicPassage: data.arabicPassage !== undefined ? data.arabicPassage.slice(0, 2000) : undefined,
      transliteration: data.transliteration !== undefined ? data.transliteration.slice(0, 1500) : undefined,
      englishExplanation: data.englishExplanation !== undefined ? data.englishExplanation.slice(0, 2000) : undefined,
      isFreePreview: data.isFreePreview,
      status: data.status,
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `lessons/${lessonId}`));
  await writeAuditLog(actorUid, 'lesson.update', 'lesson', lessonId, `Updated lesson ${data.titleEn || lessonId}`);
}

export async function deleteLessonAdmin(actorUid: string, lessonId: string, label: string): Promise<void> {
  await deleteDoc(doc(db, 'lessons', lessonId)).catch((err) =>
    handleFirestoreError(err, OperationType.DELETE, `lessons/${lessonId}`)
  );
  await writeAuditLog(actorUid, 'lesson.delete', 'lesson', lessonId, `Deleted lesson ${label}`);
}

/* ---- Public Teachers CRUD ---- */

export async function createTeacherAdmin(
  actorUid: string,
  data: {
    displayName: string;
    titleEn: string;
    titleAr: string;
    bioEn?: string;
    bioAr?: string;
    qualification?: string;
    experienceYears?: number;
    languages?: string[];
    ageGroups?: string[];
    levels?: string[];
    avatarUrl?: string;
    linkedTeacherUid?: string;
    status: 'active' | 'inactive';
  }
): Promise<string> {
  const id = genId('tch');
  const linkedUid = data.linkedTeacherUid?.trim();
  await setDoc(
    doc(db, 'public_teachers', id),
    cleanObject({
      id,
      displayName: data.displayName.slice(0, 120),
      titleEn: data.titleEn.slice(0, 120),
      titleAr: data.titleAr.slice(0, 120),
      bioEn: data.bioEn ? data.bioEn.slice(0, 500) : undefined,
      bioAr: data.bioAr ? data.bioAr.slice(0, 500) : undefined,
      qualification: data.qualification ? data.qualification.slice(0, 160) : undefined,
      experienceYears: data.experienceYears !== undefined ? Math.max(0, Math.min(80, Math.round(data.experienceYears))) : 0,
      languages: data.languages?.slice(0, 10) || ['Arabic', 'English'],
      ageGroups: data.ageGroups?.slice(0, 5) || ['adults'],
      levels: data.levels?.slice(0, 10) || ['A1', 'A2', 'B1'],
      avatarUrl: data.avatarUrl ? data.avatarUrl.slice(0, 95000) : undefined,
      linkedTeacherUid: linkedUid ? linkedUid.slice(0, 128) : undefined,
      status: data.status,
    })
  ).catch((err) => handleFirestoreError(err, OperationType.CREATE, `public_teachers/${id}`));
  await writeAuditLog(actorUid, 'teacher.create', 'teacher', id, `Added teacher ${data.displayName}`);
  return id;
}

export async function updateTeacherAdmin(
  actorUid: string,
  teacherId: string,
  data: Partial<Omit<PublicTeacher, 'id'>>
): Promise<void> {
  const linkedField =
    data.linkedTeacherUid !== undefined
      ? data.linkedTeacherUid.trim()
        ? data.linkedTeacherUid.trim().slice(0, 128)
        : deleteField()
      : undefined;
  await updateDoc(
    doc(db, 'public_teachers', teacherId),
    cleanObject({
      displayName: data.displayName?.slice(0, 120),
      titleEn: data.titleEn?.slice(0, 120),
      titleAr: data.titleAr?.slice(0, 120),
      bioEn: data.bioEn !== undefined ? data.bioEn.slice(0, 500) : undefined,
      bioAr: data.bioAr !== undefined ? data.bioAr.slice(0, 500) : undefined,
      qualification: data.qualification !== undefined ? data.qualification.slice(0, 160) : undefined,
      experienceYears: data.experienceYears !== undefined ? Math.max(0, Math.min(80, Math.round(data.experienceYears))) : undefined,
      languages: data.languages?.slice(0, 10),
      ageGroups: data.ageGroups?.slice(0, 5),
      levels: data.levels?.slice(0, 10),
      avatarUrl: data.avatarUrl !== undefined ? data.avatarUrl.slice(0, 95000) : undefined,
      linkedTeacherUid: linkedField,
      status: data.status,
    })
  ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `public_teachers/${teacherId}`));
  await writeAuditLog(actorUid, 'teacher.update', 'teacher', teacherId, `Updated teacher ${data.displayName || teacherId}`);
}

export async function deleteTeacherAdmin(actorUid: string, teacherId: string, label: string): Promise<void> {
  await deleteDoc(doc(db, 'public_teachers', teacherId)).catch((err) =>
    handleFirestoreError(err, OperationType.DELETE, `public_teachers/${teacherId}`)
  );
  await writeAuditLog(actorUid, 'teacher.delete', 'teacher', teacherId, `Removed teacher ${label}`);
}

/* ---- Plans & Pricing CRUD ---- */

export async function createPlanAdmin(
  actorUid: string,
  data: {
    code: string;
    nameEn: string;
    nameAr: string;
    billingType: 'monthly' | 'annual' | 'one_time';
    priceUsd: number;
    currency: string;
    liveCreditsMonthly?: number;
    includesTeacherReview?: boolean;
    targetAudienceEn?: string;
    targetAudienceAr?: string;
    status: 'active' | 'archived';
  }
): Promise<string> {
  const id = genId('pln');
  await setDoc(
    doc(db, 'plans', id),
    cleanObject({
      id,
      code: data.code.toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 40) || id.toUpperCase(),
      nameEn: data.nameEn.slice(0, 120),
      nameAr: data.nameAr.slice(0, 120),
      billingType: data.billingType,
      priceUsd: Math.max(0, Number(data.priceUsd)),
      currency: (data.currency || 'USD').toUpperCase().slice(0, 10),
      liveCreditsMonthly: data.liveCreditsMonthly !== undefined ? Math.max(0, Math.min(100, Math.round(data.liveCreditsMonthly))) : 0,
      includesTeacherReview: Boolean(data.includesTeacherReview),
      targetAudienceEn: data.targetAudienceEn ? data.targetAudienceEn.slice(0, 160) : undefined,
      targetAudienceAr: data.targetAudienceAr ? data.targetAudienceAr.slice(0, 160) : undefined,
      status: data.status,
    })
  ).catch((err) => handleFirestoreError(err, OperationType.CREATE, `plans/${id}`));
  await writeAuditLog(actorUid, 'plan.create', 'plan', id, `Created plan ${data.nameEn}`);
  return id;
}

export async function updatePlanAdmin(
  actorUid: string,
  planId: string,
  data: Partial<Omit<Plan, 'id'>>
): Promise<void> {
  await updateDoc(
    doc(db, 'plans', planId),
    cleanObject({
      code: data.code?.toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 40),
      nameEn: data.nameEn?.slice(0, 120),
      nameAr: data.nameAr?.slice(0, 120),
      billingType: data.billingType,
      priceUsd: data.priceUsd !== undefined ? Math.max(0, Number(data.priceUsd)) : undefined,
      currency: data.currency?.toUpperCase().slice(0, 10),
      liveCreditsMonthly: data.liveCreditsMonthly !== undefined ? Math.max(0, Math.min(100, Math.round(data.liveCreditsMonthly))) : undefined,
      includesTeacherReview: data.includesTeacherReview,
      targetAudienceEn: data.targetAudienceEn !== undefined ? data.targetAudienceEn.slice(0, 160) : undefined,
      targetAudienceAr: data.targetAudienceAr !== undefined ? data.targetAudienceAr.slice(0, 160) : undefined,
      status: data.status,
    })
  ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `plans/${planId}`));
  await writeAuditLog(actorUid, 'plan.update', 'plan', planId, `Updated plan ${data.nameEn || planId}`);
}

export async function deletePlanAdmin(actorUid: string, planId: string, label: string): Promise<void> {
  await deleteDoc(doc(db, 'plans', planId)).catch((err) =>
    handleFirestoreError(err, OperationType.DELETE, `plans/${planId}`)
  );
  await writeAuditLog(actorUid, 'plan.delete', 'plan', planId, `Deleted plan ${label}`);
}

/* ---- Testimonials CRUD ---- */

export async function fetchAllTestimonialsAdmin(): Promise<Testimonial[]> {
  const snap = await getDocs(query(collection(db, 'testimonials'), limit(40))).catch((err) =>
    handleFirestoreError(err, OperationType.LIST, 'testimonials')
  );
  return snap.docs
    .map((d) => d.data() as Testimonial)
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}

export async function createTestimonialAdmin(
  actorUid: string,
  data: {
    authorName: string;
    roleEn: string;
    roleAr: string;
    quoteEn: string;
    quoteAr: string;
    location?: string;
    rating: number;
    featured?: boolean;
    status: 'published' | 'draft';
  }
): Promise<string> {
  const id = genId('tst');
  await setDoc(
    doc(db, 'testimonials', id),
    cleanObject({
      id,
      authorName: data.authorName.trim().slice(0, 100),
      roleEn: data.roleEn.trim().slice(0, 100),
      roleAr: data.roleAr.trim().slice(0, 100),
      quoteEn: data.quoteEn.trim().slice(0, 420),
      quoteAr: data.quoteAr.trim().slice(0, 420),
      location: data.location?.trim() ? data.location.trim().slice(0, 80) : undefined,
      rating: Math.max(1, Math.min(5, Math.round(data.rating))),
      featured: Boolean(data.featured),
      status: data.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.CREATE, `testimonials/${id}`));
  await writeAuditLog(
    actorUid,
    'testimonial.create',
    'testimonial',
    id,
    `Added testimonial from ${data.authorName}`
  );
  return id;
}

export async function updateTestimonialAdmin(
  actorUid: string,
  testimonialId: string,
  data: Partial<{
    authorName: string;
    roleEn: string;
    roleAr: string;
    quoteEn: string;
    quoteAr: string;
    location?: string;
    rating: number;
    featured?: boolean;
    status: 'published' | 'draft';
  }>
): Promise<void> {
  await updateDoc(
    doc(db, 'testimonials', testimonialId),
    cleanObject({
      authorName: data.authorName !== undefined ? data.authorName.trim().slice(0, 100) : undefined,
      roleEn: data.roleEn !== undefined ? data.roleEn.trim().slice(0, 100) : undefined,
      roleAr: data.roleAr !== undefined ? data.roleAr.trim().slice(0, 100) : undefined,
      quoteEn: data.quoteEn !== undefined ? data.quoteEn.trim().slice(0, 420) : undefined,
      quoteAr: data.quoteAr !== undefined ? data.quoteAr.trim().slice(0, 420) : undefined,
      location: data.location !== undefined ? data.location.trim().slice(0, 80) : undefined,
      rating:
        data.rating !== undefined ? Math.max(1, Math.min(5, Math.round(data.rating))) : undefined,
      featured: data.featured,
      status: data.status,
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `testimonials/${testimonialId}`));
  await writeAuditLog(
    actorUid,
    'testimonial.update',
    'testimonial',
    testimonialId,
    `Updated testimonial ${data.authorName || testimonialId}`
  );
}

export async function deleteTestimonialAdmin(
  actorUid: string,
  testimonialId: string,
  label: string
): Promise<void> {
  await deleteDoc(doc(db, 'testimonials', testimonialId)).catch((err) =>
    handleFirestoreError(err, OperationType.DELETE, `testimonials/${testimonialId}`)
  );
  await writeAuditLog(
    actorUid,
    'testimonial.delete',
    'testimonial',
    testimonialId,
    `Removed testimonial from ${label}`
  );
}

export async function issueCertificateAdmin(
  actorUid: string,
  params: {
    verificationCode: string;
    studentFirstName: string;
    programTitleEn: string;
    programTitleAr?: string;
    levelCode: CefrLevel;
  }
): Promise<void> {
  const cleanCode = params.verificationCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  await setDoc(
    doc(db, 'public_certificates', cleanCode),
    cleanObject({
      verificationCode: cleanCode,
      studentFirstName: params.studentFirstName.slice(0, 80),
      programTitleEn: params.programTitleEn.slice(0, 140),
      programTitleAr: params.programTitleAr?.slice(0, 140),
      levelCode: params.levelCode,
      issuedAtIso: new Date().toISOString(),
      status: 'valid',
    })
  ).catch((err) => handleFirestoreError(err, OperationType.CREATE, `public_certificates/${cleanCode}`));
  await writeAuditLog(
    actorUid,
    'certificate.issue',
    'certificate',
    cleanCode,
    `Issued ${params.levelCode} certificate to ${params.studentFirstName}`
  );
}

export async function updateCertificateStatusAdmin(
  actorUid: string,
  verificationCode: string,
  status: 'valid' | 'revoked'
): Promise<void> {
  await updateDoc(doc(db, 'public_certificates', verificationCode), { status }).catch((err) =>
    handleFirestoreError(err, OperationType.UPDATE, `public_certificates/${verificationCode}`)
  );
  await writeAuditLog(
    actorUid,
    status === 'revoked' ? 'certificate.revoke' : 'certificate.restore',
    'certificate',
    verificationCode,
    `Set certificate ${verificationCode} status to ${status}`
  );
}

export async function fetchAllCertificatesAdmin(): Promise<PublicCertificate[]> {
  const snap = await getDocs(query(collection(db, 'public_certificates'), limit(50))).catch((err) =>
    handleFirestoreError(err, OperationType.LIST, 'public_certificates')
  );
  return snap.docs.map((d) => d.data() as PublicCertificate);
}

export async function writeAuditLog(
  actorUid: string,
  action: string,
  entityType: string,
  entityId: string,
  summary: string
): Promise<void> {
  const id = genId('aud');
  await setDoc(doc(db, 'audit_logs', id), {
    id,
    actorUid,
    action: action.slice(0, 80),
    entityType: entityType.slice(0, 60),
    entityId: entityId.slice(0, 128),
    summary: summary.slice(0, 300),
    createdAt: serverTimestamp(),
  }).catch(() => {
    // audit log silently skipped only if caller lacks admin privilege
  });
}

export async function fetchAuditLogsAdmin(): Promise<AuditLog[]> {
  const snap = await getDocs(
    query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(40))
  ).catch((err) => handleFirestoreError(err, OperationType.LIST, 'audit_logs'));
  return snap.docs.map((d) => d.data() as AuditLog);
}

/* -------------------- SUPPORT TICKETS -------------------- */

export async function createSupportTicket(requesterUid: string, subject: string, message: string): Promise<string> {
  const id = genId('tkt');
  await setDoc(doc(db, 'support_tickets', id), {
    id,
    requesterUid,
    subject: subject.slice(0, 160),
    message: message.slice(0, 1500),
    status: 'open',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `support_tickets/${id}`));
  return id;
}

export async function fetchSupportTickets(uid: string, isAdminView: boolean): Promise<SupportTicket[]> {
  const q = isAdminView
    ? query(collection(db, 'support_tickets'), limit(50))
    : query(collection(db, 'support_tickets'), where('requesterUid', '==', uid), limit(20));
  const snap = await getDocs(q).catch((err) => handleFirestoreError(err, OperationType.LIST, 'support_tickets'));
  return snap.docs.map((d) => d.data() as SupportTicket);
}

export async function updateSupportTicketStatus(
  ticketId: string,
  status: SupportTicket['status']
): Promise<void> {
  await updateDoc(doc(db, 'support_tickets', ticketId), {
    status,
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `support_tickets/${ticketId}`));
}

/* -------------------- TEACHER & STAFF JOIN REQUESTS -------------------- */

const STAFF_ROLE_LABELS: Record<RequestableStaffRole, { ar: string; en: string }> = {
  teacher: { ar: 'معلم لغة عربية', en: 'Arabic Teacher' },
  academic_supervisor: { ar: 'مشرف أكاديمي', en: 'Academic Supervisor' },
  academic_manager: { ar: 'مدير أكاديمي', en: 'Academic Manager' },
  content_manager: { ar: 'مدير محتوى ومناهج', en: 'Content Manager' },
  support_agent: { ar: 'مسؤول دعم فني', en: 'Support Agent' },
  finance_manager: { ar: 'مدير مالي', en: 'Finance Manager' },
};

export function getStaffRoleLabel(role: RequestableStaffRole, lang: InterfaceLanguage): string {
  return STAFF_ROLE_LABELS[role]?.[lang] || role;
}

export async function getMyRoleRequest(uid: string): Promise<RoleRequest | null> {
  const id = `req_${uid}`;
  try {
    const snap = await getDoc(doc(db, 'role_requests', id));
    return snap.exists() ? (snap.data() as RoleRequest) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `role_requests/${id}`);
  }
}

export async function submitOrResubmitRoleRequest(params: {
  requesterUid: string;
  requesterEmail: string;
  requesterName: string;
  requestedRole: RequestableStaffRole;
  qualification?: string;
  experienceYears?: number;
  languages?: string;
  bio?: string;
  lang: InterfaceLanguage;
}): Promise<RoleRequest> {
  const id = `req_${params.requesterUid}`;
  const ref = doc(db, 'role_requests', id);
  const existingSnap = await getDoc(ref).catch((err) =>
    handleFirestoreError(err, OperationType.GET, `role_requests/${id}`)
  );

  const commonFields = cleanObject({
    requesterName: params.requesterName.trim().slice(0, 120),
    requestedRole: params.requestedRole,
    qualification: params.qualification?.trim() ? params.qualification.trim().slice(0, 200) : undefined,
    experienceYears:
      typeof params.experienceYears === 'number' && !Number.isNaN(params.experienceYears)
        ? Math.max(0, Math.min(60, Math.round(params.experienceYears)))
        : undefined,
    languages: params.languages?.trim() ? params.languages.trim().slice(0, 200) : undefined,
    bio: params.bio?.trim() ? params.bio.trim().slice(0, 800) : undefined,
    status: 'pending' as const,
    updatedAt: serverTimestamp(),
  });

  if (existingSnap.exists()) {
    await updateDoc(ref, commonFields).catch((err) =>
      handleFirestoreError(err, OperationType.UPDATE, `role_requests/${id}`)
    );
  } else {
    await setDoc(
      ref,
      cleanObject({
        id,
        requesterUid: params.requesterUid,
        requesterEmail: params.requesterEmail.trim().slice(0, 160),
        ...commonFields,
        createdAt: serverTimestamp(),
      })
    ).catch((err) => handleFirestoreError(err, OperationType.CREATE, `role_requests/${id}`));
  }

  void sendEmailSilently({
    template: 'role_request_received',
    lang: params.lang,
    recipientName: params.requesterName,
    requestedRoleLabel: getStaffRoleLabel(params.requestedRole, params.lang),
  });

  const updatedSnap = await getDoc(ref).catch((err) =>
    handleFirestoreError(err, OperationType.GET, `role_requests/${id}`)
  );
  return updatedSnap.data() as RoleRequest;
}

export async function fetchAllRoleRequestsAdmin(): Promise<RoleRequest[]> {
  const snap = await getDocs(query(collection(db, 'role_requests'), limit(80))).catch((err) =>
    handleFirestoreError(err, OperationType.LIST, 'role_requests')
  );
  return snap.docs
    .map((d) => d.data() as RoleRequest)
    .sort((a, b) => {
      if (a.status === 'pending' && b.status !== 'pending') return -1;
      if (a.status !== 'pending' && b.status === 'pending') return 1;
      const ta = a.updatedAt?.toMillis?.() ?? 0;
      const tb = b.updatedAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
}

export async function reviewRoleRequestAdmin(params: {
  actorUid: string;
  request: RoleRequest;
  decision: 'approved' | 'rejected';
  adminNote?: string;
  createPublicTeacherCard?: boolean;
  sendDecisionEmail?: boolean;
  lang: InterfaceLanguage;
}): Promise<void> {
  const { actorUid, request, decision } = params;
  const note = params.adminNote?.trim() ? params.adminNote.trim().slice(0, 400) : undefined;
  const reqRef = doc(db, 'role_requests', request.id);

  if (decision === 'approved') {
    await updateDoc(doc(db, 'users', request.requesterUid), {
      role: request.requestedRole,
      updatedAt: serverTimestamp(),
    }).catch((err) =>
      handleFirestoreError(err, OperationType.UPDATE, `users/${request.requesterUid}`)
    );

    if (request.requestedRole === 'teacher' && params.createPublicTeacherCard) {
      const teacherId = `tch_${request.requesterUid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20)}`;
      const langList = request.languages
        ? request.languages
            .split(/[,،/]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 10)
        : ['Arabic', 'English'];
      await setDoc(
        doc(db, 'public_teachers', teacherId),
        cleanObject({
          id: teacherId,
          displayName: request.requesterName.slice(0, 120),
          titleEn: 'Certified Arabic Educator',
          titleAr: 'معلم لغة عربية معتمد',
          bioEn: request.bio?.slice(0, 500),
          bioAr: request.bio?.slice(0, 500),
          qualification: request.qualification?.slice(0, 160),
          experienceYears: request.experienceYears ?? 0,
          languages: langList.length > 0 ? langList : ['Arabic'],
          ageGroups: ['kids', 'adults'],
          levels: ['Pre-A1', 'A1', 'A2'],
          linkedTeacherUid: request.requesterUid,
          status: 'inactive',
        }),
        { merge: true }
      ).catch(() => {
        // Non-blocking: admin can still publish or edit teacher card in Catalog tab
      });
    }
  }

  await updateDoc(
    reqRef,
    cleanObject({
      status: decision,
      adminNote: note,
      reviewedByUid: actorUid,
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `role_requests/${request.id}`));

  const notifId = genId('ntf');
  const roleLabelAr = getStaffRoleLabel(request.requestedRole, 'ar');
  const roleLabelEn = getStaffRoleLabel(request.requestedRole, 'en');
  await setDoc(
    doc(db, 'notifications', notifId),
    cleanObject({
      id: notifId,
      recipientUid: request.requesterUid,
      titleAr:
        decision === 'approved'
          ? `تمت الموافقة على ترقية حسابك إلى ${roleLabelAr}`
          : 'تحديث بخصوص طلب الانضمام',
      titleEn:
        decision === 'approved'
          ? `Your account was promoted to ${roleLabelEn}`
          : 'Update on your team application',
      bodyAr:
        note ||
        (decision === 'approved'
          ? 'يمكنك الآن الدخول إلى بوابتك الجديدة من القائمة الرئيسية.'
          : 'يمكنك تحديث بياناتك وإعادة التقديم لاحقاً.'),
      bodyEn:
        note ||
        (decision === 'approved'
          ? 'You can now access your new portal from your account.'
          : 'You may update your details and reapply later.'),
      category: 'system',
      read: false,
      createdAt: serverTimestamp(),
    })
  ).catch(() => {
    // Non-blocking notification
  });

  await writeAuditLog(
    actorUid,
    decision === 'approved' ? 'role_request.approve' : 'role_request.reject',
    'role_request',
    request.id,
    `${decision === 'approved' ? 'Approved' : 'Rejected'} ${request.requestedRole} request for ${request.requesterEmail}`
  );

  if (params.sendDecisionEmail) {
    void sendEmailSilently({
      template: 'role_request_status',
      lang: params.lang,
      recipientEmail: request.requesterEmail,
      recipientName: request.requesterName,
      requestedRoleLabel: getStaffRoleLabel(request.requestedRole, params.lang),
      decision,
      adminNote: note,
    });
  }
}
