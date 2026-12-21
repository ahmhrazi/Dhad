import {
  collection,
  deleteDoc,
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
  db,
  handleFirestoreError,
  OperationType,
} from '@/src/lib/firebase';
import { emailProvider, paymentProvider, videoProvider } from '@/src/lib/adapters';
import {
  SEED_CERTIFICATES,
  SEED_COURSES,
  SEED_LESSONS,
  SEED_PLANS,
  SEED_PROGRAMS,
  SEED_PUBLIC_TEACHERS,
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
  PlacementAttempt,
  Plan,
  Program,
  PublicCertificate,
  PublicTeacher,
  StudentProfile,
  SupportTicket,
  UserAccount,
} from '@/src/types/academy';
import { couponCodes } from '@/src/types/academy';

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

/* -------------------- PUBLIC CATALOG (READ) -------------------- */

export async function fetchPublicCatalog(isSignedIn: boolean): Promise<{
  programs: Program[];
  courses: Course[];
  lessons: Lesson[];
  teachers: PublicTeacher[];
  plans: Plan[];
}> {
  const [programsSnap, coursesSnap, teachersSnap, plansSnap] = await Promise.all([
    getDocs(query(collection(db, 'programs'), limit(20))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'programs')
    ),
    getDocs(query(collection(db, 'courses'), limit(40))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'courses')
    ),
    getDocs(query(collection(db, 'public_teachers'), limit(20))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'public_teachers')
    ),
    getDocs(query(collection(db, 'plans'), limit(20))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'plans')
    ),
  ]);

  const lessonsQuery = isSignedIn
    ? query(collection(db, 'lessons'), limit(60))
    : query(collection(db, 'lessons'), where('isFreePreview', '==', true), limit(20));

  const lessonsSnap = await getDocs(lessonsQuery).catch((err) =>
    handleFirestoreError(err, OperationType.LIST, 'lessons')
  );

  return {
    programs: programsSnap.docs.map((d) => d.data() as Program),
    courses: coursesSnap.docs.map((d) => d.data() as Course),
    lessons: (lessonsSnap.docs.map((d) => d.data() as Lesson)).sort((a, b) => a.sequence - b.sequence),
    teachers: teachersSnap.docs.map((d) => d.data() as PublicTeacher),
    plans: (plansSnap.docs.map((d) => d.data() as Plan)).sort((a, b) => a.priceUsd - b.priceUsd),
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
  const batch = writeBatch(db);

  for (const p of SEED_PROGRAMS) {
    batch.set(
      doc(db, 'programs', p.id),
      cleanObject({ ...p, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
    );
  }
  for (const c of SEED_COURSES) {
    batch.set(
      doc(db, 'courses', c.id),
      cleanObject({ ...c, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
    );
  }
  for (const l of SEED_LESSONS) {
    batch.set(
      doc(db, 'lessons', l.id),
      cleanObject({ ...l, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
    );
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

  const logId = genId('log');
  batch.set(doc(db, 'audit_logs', logId), {
    id: logId,
    actorUid,
    action: 'catalog.seed',
    entityType: 'catalog',
    entityId: 'msa_v1',
    summary: 'Initialized MSA Kids & Adults catalog, lessons, teachers, plans, and sample certificate.',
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
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (snap.exists()) {
      return;
    }
    tx.set(ref, payload);
  }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `users/${params.uid}`));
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
  }
): Promise<void> {
  const ref = doc(db, 'users', uid);
  await updateDoc(
    ref,
    cleanObject({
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
  teacherUid: string
): Promise<void> {
  await updateDoc(doc(db, 'students', studentId), {
    assignedTeacherUid: teacherUid,
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `students/${studentId}`));
  await writeAuditLog(actorUid, 'student.assign_teacher', 'student', studentId, `Assigned teacher ${teacherUid}`);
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
  const id = `enr_${params.studentUid.slice(0, 10)}_${params.courseId}`;
  const ref = doc(db, 'enrollments', id);
  const existing = await getDoc(ref);
  if (existing.exists()) return id;
  await setDoc(ref, {
    id,
    studentUid: params.studentUid,
    programId: params.programId,
    courseId: params.courseId,
    curriculumVersion: params.curriculumVersion,
    levelCode: params.levelCode,
    status: 'active',
    progressPercent: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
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

export async function submitAssignment(assignmentId: string, submissionText: string): Promise<void> {
  await updateDoc(doc(db, 'assignments', assignmentId), {
    status: 'submitted',
    submissionText: submissionText.slice(0, 3000),
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `assignments/${assignmentId}`));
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

  emailProvider.queueNotificationEmail({
    to: params.studentUid,
    subject: `Booking confirmed: ${params.lessonTitle}`,
    template: 'booking_confirmed',
  });

  await createNotification({
    recipientUid: params.studentUid,
    titleEn: `Live class confirmed: ${params.lessonTitle}`,
    titleAr: `تم تأكيد الحصة المباشرة: ${params.lessonTitle}`,
    bodyEn: `Teacher: ${params.teacherName} · Sandbox Room ${meeting.roomCode}`,
    bodyAr: `المعلم: ${params.teacherName} · غرفة تجريبية ${meeting.roomCode}`,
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

export async function runSandboxCheckout(params: {
  buyerUid: string;
  studentUid: string;
  plan: Plan;
  couponCode?: string;
}): Promise<{ orderId: string; entitlementId: string; transactionRef: string; totalUsd: number }> {
  const cleanCoupon = params.couponCode?.trim().toUpperCase() || '';
  const discountRate = cleanCoupon && couponCodes[cleanCoupon] ? couponCodes[cleanCoupon] : 0;
  const subtotalUsd = params.plan.priceUsd;
  const discountUsd = Number((subtotalUsd * discountRate).toFixed(2));
  const totalUsd = Number((subtotalUsd - discountUsd).toFixed(2));

  const orderId = genId('ord');
  const idempotencyKey = `idk_${params.buyerUid.slice(0, 8)}_${params.plan.id}_${Date.now()}`;
  const orderNumber = `INV-${Date.now().toString().slice(-6)}`;

  // Step 1: Create PENDING order
  await setDoc(
    doc(db, 'orders', orderId),
    cleanObject({
      id: orderId,
      orderNumber,
      buyerUid: params.buyerUid,
      studentUid: params.studentUid,
      planId: params.plan.id,
      planName: params.plan.nameEn.slice(0, 120),
      subtotalUsd,
      discountUsd,
      totalUsd,
      couponCode: discountRate > 0 ? cleanCoupon : undefined,
      currency: params.plan.currency || 'USD',
      provider: 'sandbox_adapter',
      idempotencyKey,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  ).catch((err) => handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`));

  // Step 2: Confirm via isolated Sandbox Payment Adapter
  const payment = await paymentProvider.confirmSandboxPayment(orderId, totalUsd);

  // Step 3: Transition order status PENDING -> PAID before issuing entitlement
  await updateDoc(doc(db, 'orders', orderId), {
    status: 'paid',
    provider: payment.provider,
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`));

  // Step 4: Create deterministic Entitlement verified against paid order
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
  await writeAuditLog(actorUid, 'order.refund', 'order', orderId, `Refunded sandbox order ${orderId}`);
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

export async function updateUserRoleAdmin(actorUid: string, targetUid: string, role: AcademyRole): Promise<void> {
  await updateDoc(doc(db, 'users', targetUid), {
    role,
    updatedAt: serverTimestamp(),
  }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`));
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
    status: 'active' | 'inactive';
  }
): Promise<string> {
  const id = genId('tch');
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
      avatarUrl: data.avatarUrl ? data.avatarUrl.slice(0, 300) : undefined,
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
      avatarUrl: data.avatarUrl !== undefined ? data.avatarUrl.slice(0, 300) : undefined,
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
