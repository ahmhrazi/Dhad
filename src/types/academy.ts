import { z } from 'zod';
import type { Timestamp } from 'firebase/firestore';

export type AcademyRole =
  | 'student'
  | 'parent'
  | 'teacher'
  | 'admin'
  | 'super_admin'
  | 'academic_manager'
  | 'academic_supervisor'
  | 'finance_manager'
  | 'support_agent'
  | 'content_manager';

export type CefrLevel = 'Pre-A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type InterfaceLanguage = 'en' | 'ar';
export type LearnerType = 'adult' | 'child' | 'none';
export type PortalView = 'public' | 'placement' | 'onboarding' | 'student' | 'parent' | 'teacher' | 'admin' | 'finance';

export const CEFR_LEVELS: CefrLevel[] = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'no_show'
  | 'rescheduled';

export type AttendanceStatus = 'unmarked' | 'present' | 'absent' | 'late';

export type AccessScope =
  | 'self_paced'
  | 'guided'
  | 'private_live'
  | 'group_live'
  | 'full_program';

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  role: AcademyRole;
  learnerType?: LearnerType;
  interfaceLanguage: InterfaceLanguage;
  nativeLanguage?: string;
  timezone?: string;
  countryCode?: string;
  learningGoal?: string;
  currentLevel?: CefrLevel;
  onboardingCompleted?: boolean;
  status: 'active' | 'suspended' | 'inactive';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface StudentProfile {
  id: string;
  userUid: string;
  parentUid?: string;
  studentCode?: string;
  displayName: string;
  studentType: 'child' | 'adult';
  assignedTeacherUid?: string;
  currentLevel: CefrLevel;
  programId?: string;
  timezone?: string;
  nativeLanguage?: string;
  learningGoal?: string;
  consentStatus?: 'granted' | 'pending' | 'not_required';
  canManageBilling?: boolean;
  canManageAccount?: boolean;
  canViewProgress?: boolean;
  status: 'active' | 'paused' | 'archived';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Program {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  descriptionEn?: string;
  descriptionAr?: string;
  targetAgeGroup: 'kids' | 'adults' | 'all';
  trackCode: string;
  levels?: string[];
  estimatedWeeks?: number;
  priceUsd?: number;
  status: 'published' | 'draft' | 'archived';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Course {
  id: string;
  programId: string;
  levelCode: CefrLevel;
  titleEn: string;
  titleAr: string;
  summaryEn?: string;
  summaryAr?: string;
  curriculumVersion: number;
  estimatedHours?: number;
  lessonCount?: number;
  status: 'published' | 'draft' | 'archived';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Lesson {
  id: string;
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
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PublicTeacher {
  id: string;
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

export interface Testimonial {
  id: string;
  authorName: string;
  roleEn: string;
  roleAr: string;
  quoteEn: string;
  quoteAr: string;
  location?: string;
  rating: number;
  featured?: boolean;
  status: 'published' | 'draft';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Enrollment {
  id: string;
  studentUid: string;
  programId: string;
  courseId: string;
  curriculumVersion: number;
  levelCode: CefrLevel;
  status: 'active' | 'completed' | 'paused';
  progressPercent: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface LessonProgress {
  id: string;
  studentUid: string;
  courseId: string;
  lessonId: string;
  curriculumVersion: number;
  status: 'not_started' | 'in_progress' | 'completed';
  bestScore: number;
  attemptsCount: number;
  updatedAt: Timestamp | null;
}

export interface Assignment {
  id: string;
  studentUid: string;
  teacherUid: string;
  lessonId?: string;
  titleEn: string;
  titleAr?: string;
  instructions?: string;
  dueAt?: string;
  status: 'assigned' | 'submitted' | 'graded';
  submissionText?: string;
  attachmentAssetId?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentMime?: string;
  grade?: number;
  teacherFeedback?: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface MediaAsset {
  id: string;
  ownerUid: string;
  teacherUid?: string;
  assignmentId?: string;
  orderId?: string;
  kind: 'assignment_attachment' | 'payment_receipt';
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  createdAt: Timestamp | null;
}

export interface Booking {
  id: string;
  studentUid: string;
  studentName?: string;
  teacherUid: string;
  teacherName?: string;
  courseId?: string;
  lessonTitle?: string;
  bookingType: 'one_to_one' | 'group';
  groupCapacity?: number;
  groupCount?: number;
  slotKey?: string;
  startAtIso: string;
  endAtIso: string;
  durationMinutes?: number;
  status: BookingStatus;
  attendanceStatus?: AttendanceStatus;
  sessionRoomCode?: string;
  lessonSummary?: string;
  recommendations?: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Plan {
  id: string;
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

export type PaymentProviderId =
  | 'sandbox_adapter'
  | 'stripe'
  | 'moyasar'
  | 'tap'
  | 'paypal'
  | 'bank_transfer';

export type PaymentMethod = 'online_card' | 'bank_transfer' | 'sandbox';

export interface Order {
  id: string;
  orderNumber: string;
  buyerUid: string;
  buyerEmail?: string;
  buyerName?: string;
  studentUid: string;
  planId: string;
  planName?: string;
  subtotalUsd?: number;
  discountUsd?: number;
  totalUsd: number;
  couponCode?: string;
  currency: string;
  provider?: PaymentProviderId;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
  receiptAssetId?: string;
  receiptName?: string;
  receiptMime?: string;
  adminNote?: string;
  gatewayVerified?: boolean;
  idempotencyKey: string;
  status: 'pending' | 'paid' | 'refunded' | 'cancelled';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PaymentSettings {
  id: 'default';
  bankTransferEnabled: boolean;
  bankName?: string;
  accountHolder?: string;
  ibanOrAccount?: string;
  walletNote?: string;
  onlineEnabled: boolean;
  onlineGatewayLabel?: 'tbd' | 'stripe' | 'moyasar' | 'tap' | 'paypal';
  sandboxFallbackEnabled: boolean;
  updatedAt: Timestamp | null;
}

export interface Entitlement {
  id: string;
  studentUid: string;
  buyerUid: string;
  orderId: string;
  planId: string;
  planCode?: string;
  accessScope: AccessScope;
  status: 'active' | 'expired' | 'revoked';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface NotificationItem {
  id: string;
  recipientUid: string;
  titleEn: string;
  titleAr?: string;
  bodyEn?: string;
  bodyAr?: string;
  category: 'class' | 'assignment' | 'assessment' | 'billing' | 'system';
  read: boolean;
  createdAt: Timestamp | null;
}

export interface PublicCertificate {
  verificationCode: string;
  studentFirstName: string;
  programTitleEn: string;
  programTitleAr?: string;
  levelCode: CefrLevel;
  issuedAtIso: string;
  status: 'valid' | 'revoked';
}

export interface AuditLog {
  id: string;
  actorUid: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: Timestamp | null;
}

export interface PlacementAttempt {
  id: string;
  studentUid: string;
  scorePercent: number;
  recommendedLevel: CefrLevel;
  correctCount: number;
  totalCount: number;
  createdAt: Timestamp | null;
}

export interface SupportTicket {
  id: string;
  requesterUid: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type RoleRequestStatus = 'pending' | 'approved' | 'rejected';

export type RequestableStaffRole =
  | 'teacher'
  | 'academic_manager'
  | 'academic_supervisor'
  | 'content_manager'
  | 'support_agent'
  | 'finance_manager';

export const REQUESTABLE_STAFF_ROLES: RequestableStaffRole[] = [
  'teacher',
  'academic_supervisor',
  'academic_manager',
  'content_manager',
  'support_agent',
  'finance_manager',
];

export interface RoleRequest {
  id: string;
  requesterUid: string;
  requesterEmail: string;
  requesterName: string;
  requestedRole: RequestableStaffRole;
  qualification?: string;
  experienceYears?: number;
  languages?: string;
  bio?: string;
  status: RoleRequestStatus;
  adminNote?: string;
  reviewedByUid?: string;
  reviewedAt?: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

/* ---------------- Interactive Learning Engine Types ---------------- */

export interface VocabularyCard {
  id: string;
  arabic: string;
  transliteration: string;
  meaningEn: string;
  meaningAr?: string;
  exampleAr: string;
  exampleEn: string;
  skill: 'reading' | 'listening' | 'speaking' | 'writing';
}

export type ActivityType =
  | 'multiple_choice'
  | 'fill_blank'
  | 'word_order'
  | 'matching'
  | 'reading'
  | 'listening'
  | 'writing';

export interface LessonActivity {
  id: string;
  lessonId: string;
  type: ActivityType;
  promptEn: string;
  promptAr: string;
  arabicCue?: string;
  options?: string[];
  correctAnswer?: string;
  orderedTokens?: string[];
  matchPairs?: { leftAr: string; rightEn: string }[];
  explanationEn: string;
  explanationAr: string;
  points: number;
}

export interface PlacementQuestion {
  id: string;
  level: CefrLevel;
  skill: 'reading' | 'grammar' | 'vocabulary' | 'listening';
  promptEn: string;
  promptAr: string;
  arabicStimulus: string;
  options: { id: string; labelEn: string; labelAr: string }[];
  correctOptionId: string;
}

/* ---------------- Zod Validation Schemas ---------------- */

export const supportTicketInputSchema = z.object({
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(1500),
});

export const roleRequestInputSchema = z.object({
  requesterName: z.string().trim().min(2).max(120),
  requestedRole: z.enum([
    'teacher',
    'academic_manager',
    'academic_supervisor',
    'content_manager',
    'support_agent',
    'finance_manager',
  ]),
  qualification: z.string().trim().max(200).optional(),
  experienceYears: z.number().min(0).max(60).optional(),
  languages: z.string().trim().max(200).optional(),
  bio: z.string().trim().max(800).optional(),
});

export const childProfileInputSchema = z.object({
  displayName: z.string().trim().min(2).max(120),
  nativeLanguage: z.string().trim().min(2).max(60),
  timezone: z.string().trim().min(2).max(80),
  learningGoal: z.string().trim().min(2).max(300),
  consentGranted: z.boolean().refine((v) => v === true, {
    message: 'Parental consent is required for child accounts.',
  }),
});

export const assignmentSubmissionSchema = z.object({
  submissionText: z.string().trim().min(5).max(3000),
});

export const programInputSchema = z.object({
  titleEn: z.string().trim().min(3).max(140),
  titleAr: z.string().trim().min(2).max(140),
  descriptionEn: z.string().trim().max(600),
  descriptionAr: z.string().trim().max(600),
  targetAgeGroup: z.enum(['kids', 'adults', 'all']),
  trackCode: z.string().trim().min(2).max(40),
  levels: z.array(z.string()).max(10).optional(),
  estimatedWeeks: z.number().min(0).max(520),
  priceUsd: z.number().min(0).max(100000),
  status: z.enum(['published', 'draft', 'archived']).optional(),
});

export const courseInputSchema = z.object({
  programId: z.string().trim().min(1).max(128),
  levelCode: z.enum(['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
  titleEn: z.string().trim().min(2).max(160),
  titleAr: z.string().trim().min(2).max(160),
  summaryEn: z.string().trim().max(500).optional(),
  summaryAr: z.string().trim().max(500).optional(),
  curriculumVersion: z.number().min(1).max(1000),
  estimatedHours: z.number().min(0).max(5000).optional(),
  status: z.enum(['published', 'draft', 'archived']),
});

export const lessonInputSchema = z.object({
  courseId: z.string().trim().min(1).max(128),
  moduleTitleEn: z.string().trim().max(140).optional(),
  moduleTitleAr: z.string().trim().max(140).optional(),
  sequence: z.number().min(1).max(500),
  titleEn: z.string().trim().min(2).max(160),
  titleAr: z.string().trim().min(2).max(160),
  levelCode: z.enum(['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
  curriculumVersion: z.number().min(1).max(1000),
  estimatedMinutes: z.number().min(1).max(300).optional(),
  arabicPassage: z.string().trim().max(2000).optional(),
  transliteration: z.string().trim().max(1500).optional(),
  englishExplanation: z.string().trim().max(2000).optional(),
  isFreePreview: z.boolean().optional(),
  status: z.enum(['published', 'draft', 'archived']),
});

export const teacherInputSchema = z.object({
  displayName: z.string().trim().min(2).max(120),
  titleEn: z.string().trim().min(1).max(120),
  titleAr: z.string().trim().min(1).max(120),
  bioEn: z.string().trim().max(500).optional(),
  bioAr: z.string().trim().max(500).optional(),
  qualification: z.string().trim().max(160).optional(),
  experienceYears: z.number().min(0).max(80).optional(),
  languages: z.array(z.string()).max(10).optional(),
  ageGroups: z.array(z.string()).max(5).optional(),
  levels: z.array(z.string()).max(10).optional(),
  avatarUrl: z.string().trim().max(95000).optional(),
  linkedTeacherUid: z.string().trim().max(128).regex(/^[a-zA-Z0-9_-]*$/).optional(),
  status: z.enum(['active', 'inactive']),
});

export const planInputSchema = z.object({
  code: z.string().trim().min(1).max(40),
  nameEn: z.string().trim().min(2).max(120),
  nameAr: z.string().trim().min(2).max(120),
  billingType: z.enum(['monthly', 'annual', 'one_time']),
  priceUsd: z.number().min(0).max(100000),
  currency: z.string().trim().min(3).max(10),
  liveCreditsMonthly: z.number().min(0).max(100).optional(),
  includesTeacherReview: z.boolean().optional(),
  targetAudienceEn: z.string().trim().max(160).optional(),
  targetAudienceAr: z.string().trim().max(160).optional(),
  status: z.enum(['active', 'archived']),
});

export const testimonialInputSchema = z.object({
  authorName: z.string().trim().min(2).max(100),
  roleEn: z.string().trim().min(2).max(100),
  roleAr: z.string().trim().min(2).max(100),
  quoteEn: z.string().trim().min(5).max(420),
  quoteAr: z.string().trim().min(5).max(420),
  location: z.string().trim().max(80).optional(),
  rating: z.number().min(1).max(5),
  featured: z.boolean().optional(),
  status: z.enum(['published', 'draft']),
});

export const couponCodes: Record<string, number> = {
  WELCOME10: 0.1,
  FAMILY15: 0.15,
};
