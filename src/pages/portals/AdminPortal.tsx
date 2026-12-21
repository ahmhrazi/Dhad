import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CreditCard,
  Database,
  Eye,
  GraduationCap,
  LayoutDashboard,
  LifeBuoy,
  Pencil,
  Plus,
  RotateCcw,
  Shield,
  ShieldOff,
  Trash2,
  Users,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { auth } from '@/src/lib/firebase';
import { getTeacherAvatarFallback } from '@/src/data/seedCatalog';
import {
  createCourseAdmin,
  createLessonAdmin,
  createPlanAdmin,
  createProgramAdmin,
  createTeacherAdmin,
  deleteCourseAdmin,
  deleteLessonAdmin,
  deletePlanAdmin,
  deleteProgramAdmin,
  deleteTeacherAdmin,
  fetchAllCertificatesAdmin,
  fetchAllUsersAdmin,
  fetchAuditLogsAdmin,
  fetchStudentsForUser,
  fetchSupportTickets,
  initializeAcademyCatalog,
  issueCertificateAdmin,
  updateCertificateStatusAdmin,
  updateCourseAdmin,
  updateLessonAdmin,
  updatePlanAdmin,
  updateProgramAdmin,
  updateSupportTicketStatus,
  updateTeacherAdmin,
  updateUserRoleAdmin,
} from '@/src/services/academyService';
import {
  CEFR_LEVELS,
  courseInputSchema,
  lessonInputSchema,
  planInputSchema,
  programInputSchema,
  teacherInputSchema,
  type AcademyRole,
  type AuditLog,
  type CefrLevel,
  type Course,
  type Lesson,
  type Plan,
  type PortalView,
  type Program,
  type PublicCertificate,
  type PublicTeacher,
  type StudentProfile,
  type SupportTicket,
  type UserAccount,
} from '@/src/types/academy';
import { PortalShell, type PortalNavItem } from '@/src/components/layout/PortalShell';
import { Button, EmptyState, Modal, SkeletonRows, useToast } from '@/src/components/ui/AcademyUI';
import {
  Avatar,
  Card,
  Input,
  Select,
  StatStrip,
  StatusText,
  Tabs,
  type SemanticTone,
} from '@/src/components/ui/FormPrimitives';
import { DataTable, type DataTableColumn } from '@/src/components/ui/DataTable';
import {
  CourseFormModal,
  DeleteConfirmModal,
  LessonFormModal,
  PlanFormModal,
  ProgramFormModal,
  TeacherFormModal,
  type CourseFormValues,
  type LessonFormValues,
  type PlanFormValues,
  type ProgramFormValues,
  type TeacherFormValues,
} from '@/src/components/admin/AdminCatalogModals';

interface AdminPortalProps {
  account: UserAccount;
  programs: Program[];
  courses: Course[];
  lessons: Lesson[];
  teachers: PublicTeacher[];
  plans: Plan[];
  onRefreshCatalog: () => Promise<void>;
  activePortal: PortalView;
  onSwitchPortal: (next: PortalView) => void;
  onGoHome: () => void;
  onSignOut: () => void;
}

const ASSIGNABLE_ROLES: AcademyRole[] = [
  'student',
  'parent',
  'teacher',
  'academic_supervisor',
  'academic_manager',
  'finance_manager',
  'support_agent',
  'content_manager',
  'admin',
  'super_admin',
];

function formatRoleLabel(role: string): string {
  return role
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function contentStatusTone(status: string): SemanticTone {
  const s = status.toLowerCase();
  if (s === 'published' || s === 'active' || s === 'valid') return 'success';
  if (s === 'draft') return 'warning';
  if (s === 'revoked' || s === 'inactive') return 'error';
  return 'neutral';
}

function ticketStatusTone(status: SupportTicket['status']): SemanticTone {
  if (status === 'resolved') return 'success';
  if (status === 'in_progress') return 'info';
  return 'warning';
}

interface PendingDelete {
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
}

export function AdminPortal({
  account,
  programs,
  courses,
  lessons,
  teachers,
  plans,
  onRefreshCatalog,
  activePortal,
  onSwitchPortal,
  onGoHome,
  onSignOut,
}: AdminPortalProps) {
  const { lang, t } = useI18n();
  const { notify } = useToast();
  const [tab, setTab] = useState('overview');
  const [curriculumSubTab, setCurriculumSubTab] = useState<'programs' | 'courses' | 'lessons'>('programs');
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const [users, setUsers] = useState<UserAccount[]>([]);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [certs, setCerts] = useState<PublicCertificate[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [ticketFilter, setTicketFilter] = useState<'all' | SupportTicket['status']>('all');

  // CRUD modals state
  const [progModalOpen, setProgModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);

  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<PublicTeacher | null>(null);

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);

  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  // Certificate modal
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [certCode, setCertCode] = useState(
    () => `GAA-2026-A1-${Math.floor(100 + Math.random() * 899)}`
  );
  const [certFirstName, setCertFirstName] = useState('');
  const [certLevel, setCertLevel] = useState<CefrLevel>('A1');

  const loadData = useCallback(async () => {
    if (!auth.currentUser || auth.currentUser.uid !== account.uid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [u, s, c, tk, lg] = await Promise.all([
        fetchAllUsersAdmin(),
        fetchStudentsForUser(account.uid, true),
        fetchAllCertificatesAdmin(),
        fetchSupportTickets(account.uid, true),
        fetchAuditLogsAdmin(),
      ]);
      setUsers(u);
      setStudents(s);
      setCerts(c);
      setTickets(tk);
      setLogs(lg);
    } catch {
      notify(
        lang === 'ar'
          ? 'تعذر تحميل بيانات الإدارة. يرجى التحقق من صلاحية الحساب.'
          : 'Could not load admin datasets. Ensure admin role is verified.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [account.uid, lang, notify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const refreshAll = useCallback(async () => {
    await Promise.all([onRefreshCatalog(), loadData()]);
  }, [onRefreshCatalog, loadData]);

  const handleSeedCatalog = async () => {
    setSeeding(true);
    try {
      const res = await initializeAcademyCatalog(account.uid);
      await refreshAll();
      notify(
        lang === 'ar'
          ? `تمت تهيئة البيانات: ${res.counts.programs} برامج، ${res.counts.courses} مقررات، ${res.counts.lessons} دروس.`
          : `Catalog initialized: ${res.counts.programs} programs, ${res.counts.courses} courses, ${res.counts.lessons} lessons.`,
        'success'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Catalog initialization failed.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  /* -------------------- CRUD Handlers -------------------- */

  const handleProgramSubmit = async (values: ProgramFormValues) => {
    const parsed = programInputSchema.safeParse(values);
    if (!parsed.success) {
      notify(
        lang === 'ar'
          ? 'يرجى التحقق من العناوين والبيانات المطلوبة للبرنامج.'
          : 'Please verify program titles and required fields.',
        'error'
      );
      return;
    }
    try {
      if (editingProgram) {
        await updateProgramAdmin(account.uid, editingProgram.id, parsed.data);
        notify(lang === 'ar' ? 'تم تحديث البرنامج بنجاح.' : 'Program updated.', 'success');
      } else {
        await createProgramAdmin(account.uid, parsed.data);
        notify(lang === 'ar' ? 'تم إنشاء البرنامج بنجاح.' : 'Program created & audited.', 'success');
      }
      setProgModalOpen(false);
      setEditingProgram(null);
      await refreshAll();
    } catch {
      notify(lang === 'ar' ? 'تعذر حفظ البرنامج.' : 'Failed to save program.', 'error');
    }
  };

  const handleCourseSubmit = async (values: CourseFormValues) => {
    const parsed = courseInputSchema.safeParse(values);
    if (!parsed.success) {
      notify(lang === 'ar' ? 'يرجى إدخال بيانات المقرر بشكل صحيح.' : 'Please verify course fields.', 'error');
      return;
    }
    try {
      if (editingCourse) {
        await updateCourseAdmin(account.uid, editingCourse.id, parsed.data);
        notify(lang === 'ar' ? 'تم تحديث المقرر بنجاح.' : 'Course updated.', 'success');
      } else {
        await createCourseAdmin(account.uid, parsed.data);
        notify(lang === 'ar' ? 'تمت إضافة المقرر بنجاح.' : 'Course created.', 'success');
      }
      setCourseModalOpen(false);
      setEditingCourse(null);
      await refreshAll();
    } catch {
      notify(lang === 'ar' ? 'تعذر حفظ المقرر.' : 'Failed to save course.', 'error');
    }
  };

  const handleLessonSubmit = async (values: LessonFormValues) => {
    const parsed = lessonInputSchema.safeParse(values);
    if (!parsed.success) {
      notify(lang === 'ar' ? 'يرجى إدخال بيانات الدرس بشكل صحيح.' : 'Please verify lesson fields.', 'error');
      return;
    }
    try {
      if (editingLesson) {
        await updateLessonAdmin(account.uid, editingLesson.id, parsed.data);
        notify(lang === 'ar' ? 'تم تحديث الدرس بنجاح.' : 'Lesson updated.', 'success');
      } else {
        await createLessonAdmin(account.uid, parsed.data);
        notify(lang === 'ar' ? 'تمت إضافة الدرس بنجاح.' : 'Lesson created.', 'success');
      }
      setLessonModalOpen(false);
      setEditingLesson(null);
      await refreshAll();
    } catch {
      notify(lang === 'ar' ? 'تعذر حفظ الدرس.' : 'Failed to save lesson.', 'error');
    }
  };

  const handleTeacherSubmit = async (values: TeacherFormValues) => {
    const parsed = teacherInputSchema.safeParse(values);
    if (!parsed.success) {
      notify(lang === 'ar' ? 'يرجى إدخال بيانات المعلم بشكل صحيح.' : 'Please verify educator fields.', 'error');
      return;
    }
    try {
      if (editingTeacher) {
        await updateTeacherAdmin(account.uid, editingTeacher.id, parsed.data);
        notify(lang === 'ar' ? 'تم تحديث بيانات المعلم.' : 'Educator profile updated.', 'success');
      } else {
        await createTeacherAdmin(account.uid, parsed.data);
        notify(lang === 'ar' ? 'تمت إضافة المعلم إلى الموقع.' : 'Educator added to public catalog.', 'success');
      }
      setTeacherModalOpen(false);
      setEditingTeacher(null);
      await refreshAll();
    } catch {
      notify(lang === 'ar' ? 'تعذر حفظ بيانات المعلم.' : 'Failed to save educator.', 'error');
    }
  };

  const handlePlanSubmit = async (values: PlanFormValues) => {
    const parsed = planInputSchema.safeParse(values);
    if (!parsed.success) {
      notify(lang === 'ar' ? 'يرجى إدخال بيانات الباقة بشكل صحيح.' : 'Please verify plan fields.', 'error');
      return;
    }
    try {
      if (editingPlan) {
        await updatePlanAdmin(account.uid, editingPlan.id, parsed.data);
        notify(lang === 'ar' ? 'تم تحديث الباقة بنجاح.' : 'Plan updated.', 'success');
      } else {
        await createPlanAdmin(account.uid, parsed.data);
        notify(lang === 'ar' ? 'تمت إضافة الباقة بنجاح.' : 'Plan created.', 'success');
      }
      setPlanModalOpen(false);
      setEditingPlan(null);
      await refreshAll();
    } catch {
      notify(lang === 'ar' ? 'تعذر حفظ الباقة.' : 'Failed to save plan.', 'error');
    }
  };

  const handleIssueCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certFirstName.trim() || !certCode.trim()) return;
    try {
      await issueCertificateAdmin(account.uid, {
        verificationCode: certCode,
        studentFirstName: certFirstName.trim(),
        programTitleEn: 'MSA Mastery Program',
        programTitleAr: 'برنامج إتقان العربية الفصحى',
        levelCode: certLevel,
      });
      setCertModalOpen(false);
      setCertFirstName('');
      setCertCode(`GAA-2026-${certLevel}-${Math.floor(100 + Math.random() * 899)}`);
      await loadData();
      notify(`Certificate ${certCode.toUpperCase()} issued to registry.`, 'success');
    } catch {
      notify('Failed to issue certificate.', 'error');
    }
  };

  /* -------------------- Derived Metrics -------------------- */

  const openTicketsCount = useMemo(
    () => tickets.filter((tk) => tk.status === 'open').length,
    [tickets]
  );

  const roleDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    users.forEach((u) => {
      counts.set(u.role, (counts.get(u.role) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([role, count]) => ({
        role,
        count,
        pct: users.length > 0 ? Math.round((count / users.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [users]);

  const ticketDistribution = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter((tk) => tk.status === 'open').length;
    const inProgress = tickets.filter((tk) => tk.status === 'in_progress').length;
    const resolved = tickets.filter((tk) => tk.status === 'resolved').length;
    return [
      {
        key: 'open',
        label: lang === 'ar' ? 'مفتوحة' : 'Open',
        count: open,
        pct: total > 0 ? Math.round((open / total) * 100) : 0,
        bar: 'bg-academy-warning',
      },
      {
        key: 'in_progress',
        label: lang === 'ar' ? 'قيد المعالجة' : 'In Progress',
        count: inProgress,
        pct: total > 0 ? Math.round((inProgress / total) * 100) : 0,
        bar: 'bg-academy-info',
      },
      {
        key: 'resolved',
        label: lang === 'ar' ? 'مكتملة' : 'Resolved',
        count: resolved,
        pct: total > 0 ? Math.round((resolved / total) * 100) : 0,
        bar: 'bg-academy-success',
      },
    ];
  }, [tickets, lang]);

  const filteredTickets = useMemo(
    () => (ticketFilter === 'all' ? tickets : tickets.filter((tk) => tk.status === ticketFilter)),
    [tickets, ticketFilter]
  );

  const programNameById = useMemo(() => {
    const map = new Map<string, string>();
    programs.forEach((p) => map.set(p.id, lang === 'ar' ? p.titleAr : p.titleEn));
    return map;
  }, [programs, lang]);

  const courseNameById = useMemo(() => {
    const map = new Map<string, string>();
    courses.forEach((c) => map.set(c.id, lang === 'ar' ? c.titleAr : c.titleEn));
    return map;
  }, [courses, lang]);

  /* -------------------- Table Columns -------------------- */

  const programColumns: DataTableColumn<Program>[] = useMemo(
    () => [
      {
        key: 'program',
        header: lang === 'ar' ? 'البرنامج' : 'Program',
        sortable: true,
        sortValue: (p) => (lang === 'ar' ? p.titleAr : p.titleEn),
        hideOnMobileCard: true,
        render: (p) => (
          <div className="min-w-0">
            <div className="font-semibold text-academy-navy truncate">
              {lang === 'ar' ? p.titleAr : p.titleEn}
            </div>
            <div className="text-xs text-academy-subtle truncate">
              {lang === 'ar' ? p.titleEn : p.titleAr}
            </div>
          </div>
        ),
      },
      {
        key: 'group',
        header: lang === 'ar' ? 'الفئة' : 'Group',
        sortable: true,
        sortValue: (p) => p.targetAgeGroup,
        render: (p) => (
          <span className="text-xs uppercase font-medium text-academy-muted tracking-wide">
            {p.targetAgeGroup}
          </span>
        ),
      },
      {
        key: 'levels',
        header: lang === 'ar' ? 'المستويات' : 'Levels',
        render: (p) => (
          <span className="text-xs font-mono tabular-nums text-academy-muted">
            {(p.levels || []).join(' · ') || '—'}
          </span>
        ),
      },
      {
        key: 'price',
        header: lang === 'ar' ? 'السعر' : 'Price',
        sortable: true,
        sortValue: (p) => p.priceUsd ?? 0,
        align: 'end',
        render: (p) => (
          <span className="font-mono tabular-nums font-medium text-academy-navy">
            ${(p.priceUsd ?? 0).toFixed(0)}
          </span>
        ),
      },
      {
        key: 'status',
        header: lang === 'ar' ? 'الحالة' : 'Status',
        align: 'end',
        render: (p) => (
          <StatusText
            tone={contentStatusTone(p.status)}
            label={p.status.charAt(0).toUpperCase() + p.status.slice(1)}
          />
        ),
      },
      {
        key: 'actions',
        header: lang === 'ar' ? 'إجراءات' : 'Actions',
        align: 'end',
        render: (p) => (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Edit ${p.titleEn}`}
              onClick={() => {
                setEditingProgram(p);
                setProgModalOpen(true);
              }}
            >
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-academy-error hover:bg-academy-error-soft"
              aria-label={`Delete ${p.titleEn}`}
              onClick={() =>
                setPendingDelete({
                  title: lang === 'ar' ? 'حذف البرنامج؟' : 'Delete Program?',
                  description:
                    lang === 'ar'
                      ? `هل تريد حذف البرنامج "${p.titleAr}" نهائياً من قاعدة البيانات؟`
                      : `Permanently delete "${p.titleEn}" from Firestore?`,
                  onConfirm: async () => {
                    try {
                      await deleteProgramAdmin(account.uid, p.id, p.titleEn);
                      await refreshAll();
                      notify(lang === 'ar' ? 'تم حذف البرنامج.' : 'Program deleted.', 'info');
                    } catch {
                      notify(lang === 'ar' ? 'تعذر حذف البرنامج.' : 'Failed to delete program.', 'error');
                    }
                  },
                })
              }
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ),
      },
    ],
    [account.uid, lang, notify, refreshAll]
  );

  const courseColumns: DataTableColumn<Course>[] = useMemo(
    () => [
      {
        key: 'course',
        header: lang === 'ar' ? 'المقرر' : 'Course',
        sortable: true,
        sortValue: (c) => (lang === 'ar' ? c.titleAr : c.titleEn),
        hideOnMobileCard: true,
        render: (c) => (
          <div className="min-w-0">
            <div className="font-semibold text-academy-navy truncate">
              {lang === 'ar' ? c.titleAr : c.titleEn}
            </div>
            <div className="text-xs text-academy-subtle truncate">
              {programNameById.get(c.programId) || c.programId}
            </div>
          </div>
        ),
      },
      {
        key: 'level',
        header: lang === 'ar' ? 'المستوى' : 'Level',
        sortable: true,
        sortValue: (c) => c.levelCode,
        render: (c) => (
          <span className="font-mono tabular-nums text-xs text-academy-emerald font-medium">
            CEFR {c.levelCode} · v{c.curriculumVersion}
          </span>
        ),
      },
      {
        key: 'hours',
        header: lang === 'ar' ? 'الساعات' : 'Hours',
        align: 'end',
        render: (c) => (
          <span className="font-mono tabular-nums text-xs text-academy-muted">
            {c.estimatedHours ?? 0}h
          </span>
        ),
      },
      {
        key: 'status',
        header: lang === 'ar' ? 'الحالة' : 'Status',
        align: 'end',
        render: (c) => (
          <StatusText
            tone={contentStatusTone(c.status)}
            label={c.status.charAt(0).toUpperCase() + c.status.slice(1)}
          />
        ),
      },
      {
        key: 'actions',
        header: lang === 'ar' ? 'إجراءات' : 'Actions',
        align: 'end',
        render: (c) => (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Edit ${c.titleEn}`}
              onClick={() => {
                setEditingCourse(c);
                setCourseModalOpen(true);
              }}
            >
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-academy-error hover:bg-academy-error-soft"
              aria-label={`Delete ${c.titleEn}`}
              onClick={() =>
                setPendingDelete({
                  title: lang === 'ar' ? 'حذف المقرر؟' : 'Delete Course?',
                  description:
                    lang === 'ar'
                      ? `هل تريد حذف المقرر "${c.titleAr}" نهائياً من قاعدة البيانات؟`
                      : `Permanently delete "${c.titleEn}" from Firestore?`,
                  onConfirm: async () => {
                    try {
                      await deleteCourseAdmin(account.uid, c.id, c.titleEn);
                      await refreshAll();
                      notify(lang === 'ar' ? 'تم حذف المقرر.' : 'Course deleted.', 'info');
                    } catch {
                      notify(lang === 'ar' ? 'تعذر حذف المقرر.' : 'Failed to delete course.', 'error');
                    }
                  },
                })
              }
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ),
      },
    ],
    [account.uid, lang, notify, programNameById, refreshAll]
  );

  const lessonColumns: DataTableColumn<Lesson>[] = useMemo(
    () => [
      {
        key: 'lesson',
        header: lang === 'ar' ? 'الدرس' : 'Lesson',
        sortable: true,
        sortValue: (l) => l.sequence,
        hideOnMobileCard: true,
        render: (l) => (
          <div className="min-w-0">
            <div className="font-semibold text-academy-navy truncate">
              <span className="font-mono text-xs text-academy-subtle me-1.5">
                {String(l.sequence).padStart(2, '0')}
              </span>
              {lang === 'ar' ? l.titleAr : l.titleEn}
            </div>
            <div className="text-xs text-academy-subtle truncate">
              {courseNameById.get(l.courseId) || l.courseId}
            </div>
          </div>
        ),
      },
      {
        key: 'meta',
        header: lang === 'ar' ? 'المستوى والمدة' : 'Level / Time',
        render: (l) => (
          <span className="font-mono tabular-nums text-xs text-academy-muted">
            {l.levelCode} · {l.estimatedMinutes ?? 15}m
          </span>
        ),
      },
      {
        key: 'preview',
        header: lang === 'ar' ? 'معاينة مجانية' : 'Preview',
        render: (l) => (
          <button
            type="button"
            onClick={async () => {
              try {
                await updateLessonAdmin(account.uid, l.id, { isFreePreview: !l.isFreePreview });
                await refreshAll();
                notify(
                  l.isFreePreview
                    ? lang === 'ar'
                      ? 'تم إلغاء المعاينة المجانية.'
                      : 'Free preview disabled.'
                    : lang === 'ar'
                    ? 'تم تفعيل المعاينة المجانية.'
                    : 'Free preview enabled.',
                  'info'
                );
              } catch {
                notify('Could not toggle preview.', 'error');
              }
            }}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-[8px] border cursor-pointer transition-colors ${
              l.isFreePreview
                ? 'bg-academy-emerald/10 border-academy-emerald/25 text-academy-emerald'
                : 'bg-academy-canvas border-academy-border text-academy-subtle hover:text-academy-navy'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>{l.isFreePreview ? (lang === 'ar' ? 'مجاني' : 'Free') : lang === 'ar' ? 'مغلق' : 'Locked'}</span>
          </button>
        ),
      },
      {
        key: 'status',
        header: lang === 'ar' ? 'الحالة' : 'Status',
        align: 'end',
        render: (l) => (
          <StatusText
            tone={contentStatusTone(l.status)}
            label={l.status.charAt(0).toUpperCase() + l.status.slice(1)}
          />
        ),
      },
      {
        key: 'actions',
        header: lang === 'ar' ? 'إجراءات' : 'Actions',
        align: 'end',
        render: (l) => (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Edit ${l.titleEn}`}
              onClick={() => {
                setEditingLesson(l);
                setLessonModalOpen(true);
              }}
            >
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-academy-error hover:bg-academy-error-soft"
              aria-label={`Delete ${l.titleEn}`}
              onClick={() =>
                setPendingDelete({
                  title: lang === 'ar' ? 'حذف الدرس؟' : 'Delete Lesson?',
                  description:
                    lang === 'ar'
                      ? `هل تريد حذف الدرس "${l.titleAr}" نهائياً؟`
                      : `Permanently delete "${l.titleEn}"?`,
                  onConfirm: async () => {
                    try {
                      await deleteLessonAdmin(account.uid, l.id, l.titleEn);
                      await refreshAll();
                      notify(lang === 'ar' ? 'تم حذف الدرس.' : 'Lesson deleted.', 'info');
                    } catch {
                      notify(lang === 'ar' ? 'تعذر حذف الدرس.' : 'Failed to delete lesson.', 'error');
                    }
                  },
                })
              }
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ),
      },
    ],
    [account.uid, courseNameById, lang, notify, refreshAll]
  );

  const teacherColumns: DataTableColumn<PublicTeacher>[] = useMemo(
    () => [
      {
        key: 'teacher',
        header: lang === 'ar' ? 'المعلم' : 'Educator',
        sortable: true,
        sortValue: (tc) => tc.displayName,
        hideOnMobileCard: true,
        render: (tc) => {
          const avatar = getTeacherAvatarFallback(tc);
          return (
            <div className="flex items-center gap-3 min-w-0">
              {avatar ? (
                <img
                  src={avatar}
                  alt={tc.displayName}
                  className="w-9 h-9 rounded-[10px] object-cover object-top border border-academy-border shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Avatar name={tc.displayName} size="sm" tone="emerald" />
              )}
              <div className="min-w-0">
                <div className="font-semibold text-academy-navy truncate">{tc.displayName}</div>
                <div className="text-xs text-academy-subtle truncate">
                  {lang === 'ar' ? tc.titleAr : tc.titleEn}
                </div>
              </div>
            </div>
          );
        },
      },
      {
        key: 'groups',
        header: lang === 'ar' ? 'الفئات والمستويات' : 'Groups & Levels',
        render: (tc) => (
          <div className="text-xs text-academy-muted space-y-0.5">
            <div className="capitalize">{(tc.ageGroups || []).join(', ') || '—'}</div>
            <div className="font-mono text-[11px] text-academy-subtle">
              {(tc.levels || []).join(' · ') || '—'}
            </div>
          </div>
        ),
      },
      {
        key: 'exp',
        header: lang === 'ar' ? 'الخبرة' : 'Exp',
        align: 'end',
        render: (tc) => (
          <span className="font-mono tabular-nums text-xs text-academy-navy">
            {tc.experienceYears ?? 0} {lang === 'ar' ? 'سنة' : 'yrs'}
          </span>
        ),
      },
      {
        key: 'status',
        header: lang === 'ar' ? 'الحالة' : 'Status',
        align: 'end',
        render: (tc) => (
          <StatusText
            tone={contentStatusTone(tc.status)}
            label={tc.status === 'active' ? (lang === 'ar' ? 'نشط' : 'Active') : lang === 'ar' ? 'مخفي' : 'Inactive'}
          />
        ),
      },
      {
        key: 'actions',
        header: lang === 'ar' ? 'إجراءات' : 'Actions',
        align: 'end',
        render: (tc) => (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Edit ${tc.displayName}`}
              onClick={() => {
                setEditingTeacher(tc);
                setTeacherModalOpen(true);
              }}
            >
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-academy-error hover:bg-academy-error-soft"
              aria-label={`Delete ${tc.displayName}`}
              onClick={() =>
                setPendingDelete({
                  title: lang === 'ar' ? 'إزالة المعلم؟' : 'Remove Educator?',
                  description:
                    lang === 'ar'
                      ? `هل تريد إزالة "${tc.displayName}" من دليل المعلمين في الموقع؟`
                      : `Remove "${tc.displayName}" from the public educators directory?`,
                  onConfirm: async () => {
                    try {
                      await deleteTeacherAdmin(account.uid, tc.id, tc.displayName);
                      await refreshAll();
                      notify(lang === 'ar' ? 'تمت إزالة المعلم.' : 'Educator removed.', 'info');
                    } catch {
                      notify(lang === 'ar' ? 'تعذرت إزالة المعلم.' : 'Failed to remove educator.', 'error');
                    }
                  },
                })
              }
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ),
      },
    ],
    [account.uid, lang, notify, refreshAll]
  );

  const planColumns: DataTableColumn<Plan>[] = useMemo(
    () => [
      {
        key: 'plan',
        header: lang === 'ar' ? 'الباقة' : 'Plan',
        sortable: true,
        sortValue: (pl) => (lang === 'ar' ? pl.nameAr : pl.nameEn),
        hideOnMobileCard: true,
        render: (pl) => (
          <div className="min-w-0">
            <div className="font-semibold text-academy-navy truncate">
              {lang === 'ar' ? pl.nameAr : pl.nameEn}
            </div>
            <div className="text-xs font-mono text-academy-subtle">{pl.code}</div>
          </div>
        ),
      },
      {
        key: 'billing',
        header: lang === 'ar' ? 'الفوترة' : 'Billing',
        render: (pl) => (
          <span className="text-xs capitalize text-academy-muted">
            {pl.billingType.replace('_', ' ')}
          </span>
        ),
      },
      {
        key: 'credits',
        header: lang === 'ar' ? 'الحصص المباشرة' : 'Live Credits',
        align: 'end',
        render: (pl) => (
          <span className="font-mono tabular-nums text-xs text-academy-muted">
            {pl.liveCreditsMonthly ?? 0} / mo
          </span>
        ),
      },
      {
        key: 'price',
        header: lang === 'ar' ? 'السعر' : 'Price',
        sortable: true,
        sortValue: (pl) => pl.priceUsd,
        align: 'end',
        render: (pl) => (
          <span className="font-mono tabular-nums font-semibold text-academy-navy">
            ${pl.priceUsd.toFixed(0)}
          </span>
        ),
      },
      {
        key: 'status',
        header: lang === 'ar' ? 'الحالة' : 'Status',
        align: 'end',
        render: (pl) => (
          <StatusText
            tone={contentStatusTone(pl.status)}
            label={pl.status === 'active' ? (lang === 'ar' ? 'نشطة' : 'Active') : lang === 'ar' ? 'مؤرشفة' : 'Archived'}
          />
        ),
      },
      {
        key: 'actions',
        header: lang === 'ar' ? 'إجراءات' : 'Actions',
        align: 'end',
        render: (pl) => (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Edit ${pl.nameEn}`}
              onClick={() => {
                setEditingPlan(pl);
                setPlanModalOpen(true);
              }}
            >
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-academy-error hover:bg-academy-error-soft"
              aria-label={`Delete ${pl.nameEn}`}
              onClick={() =>
                setPendingDelete({
                  title: lang === 'ar' ? 'حذف الباقة؟' : 'Delete Plan?',
                  description:
                    lang === 'ar'
                      ? `هل تريد حذف باقة "${pl.nameAr}" نهائياً؟`
                      : `Permanently delete plan "${pl.nameEn}"?`,
                  onConfirm: async () => {
                    try {
                      await deletePlanAdmin(account.uid, pl.id, pl.nameEn);
                      await refreshAll();
                      notify(lang === 'ar' ? 'تم حذف الباقة.' : 'Plan deleted.', 'info');
                    } catch {
                      notify(lang === 'ar' ? 'تعذر حذف الباقة.' : 'Failed to delete plan.', 'error');
                    }
                  },
                })
              }
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ),
      },
    ],
    [account.uid, lang, notify, refreshAll]
  );

  const userColumns: DataTableColumn<UserAccount>[] = useMemo(
    () => [
      {
        key: 'user',
        header: lang === 'ar' ? 'المستخدم' : 'User',
        sortable: true,
        sortValue: (u) => u.displayName,
        hideOnMobileCard: true,
        render: (u) => (
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              name={u.displayName}
              size="sm"
              tone={u.role === 'admin' || u.role === 'super_admin' ? 'navy' : 'emerald'}
            />
            <div className="min-w-0">
              <div className="font-medium text-academy-navy truncate">{u.displayName}</div>
              <div className="text-xs font-mono text-academy-subtle truncate">{u.email}</div>
            </div>
          </div>
        ),
      },
      {
        key: 'role',
        header: lang === 'ar' ? 'الدور والصلاحية' : 'Role',
        sortable: true,
        sortValue: (u) => u.role,
        render: (u) => (
          <Select
            aria-label={`Role for ${u.displayName}`}
            value={u.role}
            onChange={async (e) => {
              try {
                await updateUserRoleAdmin(account.uid, u.uid, e.target.value as AcademyRole);
                await loadData();
                notify(`Updated role for ${u.displayName}.`, 'success');
              } catch {
                notify('Failed to update user role.', 'error');
              }
            }}
            className="text-xs py-1.5 min-h-[34px] max-w-[190px]"
          >
            {ASSIGNABLE_ROLES.map((r) => (
              <option key={r} value={r}>
                {formatRoleLabel(r)}
              </option>
            ))}
          </Select>
        ),
      },
      {
        key: 'level',
        header: lang === 'ar' ? 'المستوى' : 'Level',
        align: 'end',
        render: (u) => (
          <span className="text-xs font-mono tabular-nums text-academy-muted">
            {u.currentLevel ? `CEFR ${u.currentLevel}` : '—'}
          </span>
        ),
      },
    ],
    [account.uid, lang, loadData, notify]
  );

  const certColumns: DataTableColumn<PublicCertificate>[] = useMemo(
    () => [
      {
        key: 'code',
        header: lang === 'ar' ? 'رمز التحقق' : 'Code',
        sortable: true,
        sortValue: (c) => c.verificationCode,
        render: (c) => (
          <span className="font-mono text-xs font-medium text-academy-navy">
            {c.verificationCode}
          </span>
        ),
      },
      {
        key: 'recipient',
        header: lang === 'ar' ? 'المستفيد' : 'Recipient',
        sortable: true,
        sortValue: (c) => c.studentFirstName,
        hideOnMobileCard: true,
        render: (c) => <span className="font-medium text-academy-ink">{c.studentFirstName}</span>,
      },
      {
        key: 'level',
        header: lang === 'ar' ? 'المستوى' : 'Level',
        render: (c) => (
          <span className="font-mono tabular-nums text-xs text-academy-muted">
            CEFR {c.levelCode}
          </span>
        ),
      },
      {
        key: 'issued',
        header: lang === 'ar' ? 'تاريخ الإصدار' : 'Issued',
        sortable: true,
        sortValue: (c) => c.issuedAtIso,
        render: (c) => (
          <span className="font-mono tabular-nums text-xs text-academy-subtle">
            {c.issuedAtIso.slice(0, 10)}
          </span>
        ),
      },
      {
        key: 'status',
        header: lang === 'ar' ? 'الحالة' : 'Status',
        align: 'end',
        render: (c) => (
          <StatusText
            tone={contentStatusTone(c.status)}
            label={c.status === 'valid' ? (lang === 'ar' ? 'سارية' : 'Valid') : lang === 'ar' ? 'ملغاة' : 'Revoked'}
          />
        ),
      },
      {
        key: 'actions',
        header: lang === 'ar' ? 'إجراء' : 'Action',
        align: 'end',
        render: (c) => (
          <Button
            size="sm"
            variant="ghost"
            className={c.status === 'valid' ? 'text-academy-error hover:bg-academy-error-soft' : 'text-academy-emerald'}
            onClick={async () => {
              const nextStatus = c.status === 'valid' ? 'revoked' : 'valid';
              try {
                await updateCertificateStatusAdmin(account.uid, c.verificationCode, nextStatus);
                await loadData();
                notify(
                  nextStatus === 'revoked'
                    ? lang === 'ar'
                      ? 'تم إلغاء صلاحية الشهادة.'
                      : 'Certificate revoked.'
                    : lang === 'ar'
                    ? 'تمت استعادة الشهادة.'
                    : 'Certificate restored.',
                  'info'
                );
              } catch {
                notify('Could not update certificate status.', 'error');
              }
            }}
          >
            {c.status === 'valid' ? (
              <>
                <ShieldOff className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'إلغاء' : 'Revoke'}</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'استعادة' : 'Restore'}</span>
              </>
            )}
          </Button>
        ),
      },
    ],
    [account.uid, lang, loadData, notify]
  );

  const auditColumns: DataTableColumn<AuditLog>[] = useMemo(
    () => [
      {
        key: 'action',
        header: lang === 'ar' ? 'الإجراء' : 'Action',
        sortable: true,
        sortValue: (l) => l.action,
        render: (l) => (
          <span className="font-mono text-xs font-medium text-academy-emerald">{l.action}</span>
        ),
      },
      {
        key: 'entity',
        header: lang === 'ar' ? 'الكيان' : 'Entity',
        render: (l) => (
          <span className="font-mono text-xs text-academy-subtle break-all">
            {l.entityType}/{l.entityId}
          </span>
        ),
      },
      {
        key: 'summary',
        header: lang === 'ar' ? 'التفاصيل' : 'Summary',
        render: (l) => <span className="text-xs sm:text-sm text-academy-ink">{l.summary}</span>,
      },
    ],
    [lang]
  );

  const navItems: PortalNavItem[] = [
    { id: 'overview', label: t.dashboard, icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'curriculum',
      label: lang === 'ar' ? 'المناهج والبرامج' : 'Curriculum',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'teachers',
      label: lang === 'ar' ? 'المعلمون' : 'Educators',
      icon: <GraduationCap className="w-4 h-4" />,
      badge: teachers.length,
    },
    {
      id: 'plans',
      label: lang === 'ar' ? 'الباقات والأسعار' : 'Plans & Pricing',
      icon: <CreditCard className="w-4 h-4" />,
    },
    {
      id: 'users',
      label: lang === 'ar' ? 'المستخدمون والأدوار' : 'Users & Roles',
      icon: <Users className="w-4 h-4" />,
    },
    { id: 'certificates', label: t.certificates, icon: <Award className="w-4 h-4" /> },
    {
      id: 'tickets',
      label: lang === 'ar' ? 'تذاكر الدعم' : 'Support Tickets',
      icon: <LifeBuoy className="w-4 h-4" />,
      badge: openTicketsCount,
    },
    {
      id: 'audit',
      label: lang === 'ar' ? 'سجل التدقيق' : 'Audit Logs',
      icon: <Shield className="w-4 h-4" />,
    },
  ];

  const seedButton = (
    <Button variant="secondary" size="sm" disabled={seeding} onClick={handleSeedCatalog}>
      <Database className="w-4 h-4" />
      <span>{seeding ? (lang === 'ar' ? 'جارٍ التهيئة...' : 'Initializing...') : t.initializeCatalog}</span>
    </Button>
  );

  return (
    <PortalShell
      portalTitle={lang === 'ar' ? 'لوحة التحكم الإدارية' : 'Admin & Academic'}
      portalSubtitle={formatRoleLabel(account.role)}
      activePortal={activePortal}
      isAdmin
      onSwitchPortal={onSwitchPortal}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      userName={account.displayName}
      onGoHome={onGoHome}
      onSignOut={onSignOut}
      headerAction={seedButton}
    >
      {loading ? (
        <SkeletonRows count={4} />
      ) : (
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold text-academy-navy tracking-tight">
                {lang === 'ar' ? 'لوحة التحكم الشاملة للمنصة' : 'Academy Operations Console'}
              </h1>
              <p className="text-xs sm:text-sm text-academy-subtle max-w-2xl">
                {lang === 'ar'
                  ? 'أضف وعدّل واحذف البرامج والمقررات والدروس والمعلمين والباقات والشهادات وتابع الصلاحيات وسجل التدقيق مباشرة.'
                  : 'Create, edit, publish, or remove programs, courses, lessons, educators, pricing plans, and certificates with live Firestore persistence.'}
              </p>
            </div>
            <div className="lg:hidden shrink-0">{seedButton}</div>
          </div>

          {/* Overview Tab */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <StatStrip
                items={[
                  {
                    label: lang === 'ar' ? 'المناهج المنشورة' : 'Live Catalog',
                    value: `${programs.length} / ${courses.length} / ${lessons.length}`,
                    helper:
                      lang === 'ar' ? 'برامج / مقررات / دروس' : 'Programs / Courses / Lessons',
                    tone: 'emerald',
                  },
                  {
                    label: lang === 'ar' ? 'المعلمون والباقات' : 'Educators & Plans',
                    value: `${teachers.length} / ${plans.length}`,
                    helper: lang === 'ar' ? 'معلمون / باقات اشتراك' : 'Educators / Pricing Plans',
                    tone: 'navy',
                  },
                  {
                    label: lang === 'ar' ? 'المستخدمون والطلاب' : 'Users & Students',
                    value: `${users.length} / ${students.length}`,
                    helper:
                      lang === 'ar'
                        ? `${roleDistribution.length} أدوار نشطة`
                        : `${roleDistribution.length} active roles`,
                    tone: 'navy',
                  },
                  {
                    label: lang === 'ar' ? 'الشهادات الصادرة' : 'Issued Certificates',
                    value: certs.length,
                    helper:
                      lang === 'ar'
                        ? `${openTicketsCount} تذاكر دعم مفتوحة`
                        : `${openTicketsCount} open support tickets`,
                    tone: 'gold',
                  },
                ]}
              />

              <div className="grid lg:grid-cols-3 gap-5">
                <Card className="lg:col-span-2 space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-academy-navy">
                        {lang === 'ar' ? 'توزيع الأدوار الفعلي' : 'Account Role Distribution'}
                      </h2>
                      <p className="text-xs text-academy-subtle mt-0.5">
                        {lang === 'ar'
                          ? 'مبني مباشرة على الحسابات المسجلة في قاعدة البيانات.'
                          : 'Computed directly from registered user accounts.'}
                      </p>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-academy-muted">
                      {users.length} {lang === 'ar' ? 'حساب' : 'total'}
                    </span>
                  </div>

                  {roleDistribution.length === 0 ? (
                    <p className="text-sm text-academy-subtle py-4">
                      {lang === 'ar' ? 'لا توجد حسابات مسجلة بعد.' : 'No registered accounts available yet.'}
                    </p>
                  ) : (
                    <div className="space-y-3.5">
                      {roleDistribution.map((entry) => (
                        <div key={entry.role} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-academy-navy">
                              {formatRoleLabel(entry.role)}
                            </span>
                            <span className="font-mono tabular-nums text-academy-subtle">
                              {entry.count} · {entry.pct}%
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-academy-surface-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-academy-navy transition-all duration-300"
                              style={{ width: `${Math.max(entry.pct, 3)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                <div className="space-y-5">
                  <Card className="space-y-3">
                    <h2 className="text-sm font-semibold text-academy-navy">
                      {lang === 'ar' ? 'إجراءات الإدارة السريعة' : 'Quick Management'}
                    </h2>
                    <div className="flex flex-col gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => {
                          setEditingProgram(null);
                          setTab('curriculum');
                          setCurriculumSubTab('programs');
                          setProgModalOpen(true);
                        }}
                      >
                        <Plus className="w-4 h-4 text-academy-emerald" />
                        <span>{lang === 'ar' ? 'إضافة برنامج جديد' : 'Add Program'}</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => {
                          setEditingCourse(null);
                          setTab('curriculum');
                          setCurriculumSubTab('courses');
                          setCourseModalOpen(true);
                        }}
                      >
                        <Plus className="w-4 h-4 text-academy-emerald" />
                        <span>{lang === 'ar' ? 'إضافة مقرر دراسي' : 'Add Course'}</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => {
                          setEditingLesson(null);
                          setTab('curriculum');
                          setCurriculumSubTab('lessons');
                          setLessonModalOpen(true);
                        }}
                      >
                        <Plus className="w-4 h-4 text-academy-emerald" />
                        <span>{lang === 'ar' ? 'إضافة درس جديد' : 'Add Lesson'}</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => {
                          setEditingTeacher(null);
                          setTab('teachers');
                          setTeacherModalOpen(true);
                        }}
                      >
                        <GraduationCap className="w-4 h-4 text-academy-navy" />
                        <span>{lang === 'ar' ? 'إضافة معلم جديد' : 'Add Educator'}</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => {
                          setEditingPlan(null);
                          setTab('plans');
                          setPlanModalOpen(true);
                        }}
                      >
                        <CreditCard className="w-4 h-4 text-academy-gold" />
                        <span>{lang === 'ar' ? 'إضافة باقة اشتراك' : 'Add Pricing Plan'}</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => {
                          setTab('certificates');
                          setCertModalOpen(true);
                        }}
                      >
                        <Award className="w-4 h-4 text-academy-gold" />
                        <span>{lang === 'ar' ? 'إصدار شهادة موثقة' : 'Issue Certificate'}</span>
                      </Button>
                    </div>
                  </Card>

                  <Card className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-semibold text-academy-navy">
                        {lang === 'ar' ? 'حالة الدعم' : 'Support Queue'}
                      </h2>
                      <span className="text-xs font-mono tabular-nums text-academy-subtle">
                        {tickets.length}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {ticketDistribution.map((row) => (
                        <div key={row.key} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-academy-muted">{row.label}</span>
                            <span className="font-mono tabular-nums font-medium text-academy-navy">
                              {row.count}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-academy-surface-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full ${row.bar} transition-all duration-300`}
                              style={{ width: `${row.count > 0 ? Math.max(row.pct, 6) : 0}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          )}

          {/* Curriculum Tab (Programs / Courses / Lessons) */}
          {tab === 'curriculum' && (
            <div className="space-y-4">
              <Tabs
                value={curriculumSubTab}
                onChange={setCurriculumSubTab}
                options={[
                  {
                    id: 'programs',
                    label: lang === 'ar' ? 'البرامج' : 'Programs',
                    count: programs.length,
                  },
                  {
                    id: 'courses',
                    label: lang === 'ar' ? 'المقررات' : 'Courses',
                    count: courses.length,
                  },
                  {
                    id: 'lessons',
                    label: lang === 'ar' ? 'الدروس' : 'Lessons',
                    count: lessons.length,
                  },
                ]}
              />

              {curriculumSubTab === 'programs' &&
                (programs.length === 0 ? (
                  <EmptyState
                    icon={<BookOpen className="w-5 h-5" />}
                    title={lang === 'ar' ? 'لا توجد برامج منشورة بعد' : 'No published programs yet'}
                    description={
                      lang === 'ar'
                        ? 'اضغط على تهيئة المنهج لإضافة البيانات الأساسية أو أنشئ برنامجاً جديداً.'
                        : 'Initialize the starter MSA catalog or create a custom program.'
                    }
                    action={
                      <div className="flex flex-wrap gap-2 justify-center">
                        {seedButton}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingProgram(null);
                            setProgModalOpen(true);
                          }}
                        >
                          <Plus className="w-4 h-4" />
                          <span>{lang === 'ar' ? 'إضافة برنامج' : 'Add Program'}</span>
                        </Button>
                      </div>
                    }
                  />
                ) : (
                  <DataTable
                    rows={programs}
                    columns={programColumns}
                    rowKey={(p) => p.id}
                    searchPlaceholder={lang === 'ar' ? 'ابحث في البرامج…' : 'Search programs…'}
                    searchText={(p) => `${p.titleEn} ${p.titleAr} ${p.trackCode || ''}`}
                    filterLabel={lang === 'ar' ? 'الفئة' : 'Group'}
                    filterOptions={[
                      { value: 'kids', label: lang === 'ar' ? 'الأطفال' : 'Kids' },
                      { value: 'adults', label: lang === 'ar' ? 'البالغون' : 'Adults' },
                      { value: 'all', label: lang === 'ar' ? 'الجميع' : 'All Ages' },
                    ]}
                    filterValue={(p) => p.targetAgeGroup}
                    mobileTitle={(p) => (lang === 'ar' ? p.titleAr : p.titleEn)}
                    toolbarEnd={
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setEditingProgram(null);
                          setProgModalOpen(true);
                        }}
                      >
                        <Plus className="w-4 h-4" />
                        <span>{lang === 'ar' ? 'إضافة برنامج' : 'Add Program'}</span>
                      </Button>
                    }
                  />
                ))}

              {curriculumSubTab === 'courses' && (
                <DataTable
                  rows={courses}
                  columns={courseColumns}
                  rowKey={(c) => c.id}
                  searchPlaceholder={lang === 'ar' ? 'ابحث في المقررات…' : 'Search courses…'}
                  searchText={(c) => `${c.titleEn} ${c.titleAr} ${c.levelCode}`}
                  filterLabel={lang === 'ar' ? 'المستوى' : 'Level'}
                  filterOptions={CEFR_LEVELS.map((l) => ({ value: l, label: l }))}
                  filterValue={(c) => c.levelCode}
                  mobileTitle={(c) => (lang === 'ar' ? c.titleAr : c.titleEn)}
                  emptyMessage={lang === 'ar' ? 'لا توجد مقررات بعد.' : 'No courses found yet.'}
                  toolbarEnd={
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={programs.length === 0}
                      onClick={() => {
                        setEditingCourse(null);
                        setCourseModalOpen(true);
                      }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'إضافة مقرر' : 'Add Course'}</span>
                    </Button>
                  }
                />
              )}

              {curriculumSubTab === 'lessons' && (
                <DataTable
                  rows={lessons}
                  columns={lessonColumns}
                  rowKey={(l) => l.id}
                  searchPlaceholder={lang === 'ar' ? 'ابحث في الدروس…' : 'Search lessons…'}
                  searchText={(l) => `${l.titleEn} ${l.titleAr} ${l.moduleTitleEn || ''}`}
                  filterLabel={lang === 'ar' ? 'المستوى' : 'Level'}
                  filterOptions={CEFR_LEVELS.map((l) => ({ value: l, label: l }))}
                  filterValue={(l) => l.levelCode}
                  mobileTitle={(l) => (lang === 'ar' ? l.titleAr : l.titleEn)}
                  emptyMessage={lang === 'ar' ? 'لا توجد دروس بعد.' : 'No lessons found yet.'}
                  toolbarEnd={
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={courses.length === 0}
                      onClick={() => {
                        setEditingLesson(null);
                        setLessonModalOpen(true);
                      }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'إضافة درس' : 'Add Lesson'}</span>
                    </Button>
                  }
                />
              )}
            </div>
          )}

          {/* Educators Tab */}
          {tab === 'teachers' &&
            (teachers.length === 0 ? (
              <EmptyState
                icon={<GraduationCap className="w-5 h-5" />}
                title={lang === 'ar' ? 'لا يوجد معلمون مضافون بعد' : 'No educators in catalog yet'}
                description={
                  lang === 'ar'
                    ? 'أضف أول معلم ليظهر مباشرة في قسم المعلمين على الموقع العام.'
                    : 'Add your first educator to display on the public website directory.'
                }
                action={
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEditingTeacher(null);
                      setTeacherModalOpen(true);
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'إضافة معلم' : 'Add Educator'}</span>
                  </Button>
                }
              />
            ) : (
              <DataTable
                rows={teachers}
                columns={teacherColumns}
                rowKey={(tc) => tc.id}
                searchPlaceholder={lang === 'ar' ? 'ابحث باسم المعلم…' : 'Search educators…'}
                searchText={(tc) => `${tc.displayName} ${tc.titleEn} ${tc.titleAr}`}
                filterLabel={lang === 'ar' ? 'الحالة' : 'Status'}
                filterOptions={[
                  { value: 'active', label: lang === 'ar' ? 'نشط' : 'Active' },
                  { value: 'inactive', label: lang === 'ar' ? 'مخفي' : 'Inactive' },
                ]}
                filterValue={(tc) => tc.status}
                mobileTitle={(tc) => tc.displayName}
                toolbarEnd={
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      setEditingTeacher(null);
                      setTeacherModalOpen(true);
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'إضافة معلم' : 'Add Educator'}</span>
                  </Button>
                }
              />
            ))}

          {/* Plans & Pricing Tab */}
          {tab === 'plans' &&
            (plans.length === 0 ? (
              <EmptyState
                icon={<CreditCard className="w-5 h-5" />}
                title={lang === 'ar' ? 'لا توجد باقات أسعار بعد' : 'No pricing plans yet'}
                description={
                  lang === 'ar'
                    ? 'أنشئ باقات شهرية أو سنوية لتظهر في صفحة الأسعار وبوابة الطالب وولي الأمر.'
                    : 'Create monthly, annual, or one-time plans for the public pricing section.'
                }
                action={
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEditingPlan(null);
                      setPlanModalOpen(true);
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'إضافة باقة' : 'Add Plan'}</span>
                  </Button>
                }
              />
            ) : (
              <DataTable
                rows={plans}
                columns={planColumns}
                rowKey={(pl) => pl.id}
                searchPlaceholder={lang === 'ar' ? 'ابحث في الباقات…' : 'Search plans…'}
                searchText={(pl) => `${pl.nameEn} ${pl.nameAr} ${pl.code}`}
                filterLabel={lang === 'ar' ? 'الحالة' : 'Status'}
                filterOptions={[
                  { value: 'active', label: lang === 'ar' ? 'نشطة' : 'Active' },
                  { value: 'archived', label: lang === 'ar' ? 'مؤرشفة' : 'Archived' },
                ]}
                filterValue={(pl) => pl.status}
                mobileTitle={(pl) => (lang === 'ar' ? pl.nameAr : pl.nameEn)}
                toolbarEnd={
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      setEditingPlan(null);
                      setPlanModalOpen(true);
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'إضافة باقة' : 'Add Plan'}</span>
                  </Button>
                }
              />
            ))}

          {/* Users & Roles Tab */}
          {tab === 'users' && (
            <DataTable
              rows={users}
              columns={userColumns}
              rowKey={(u) => u.uid}
              searchPlaceholder={
                lang === 'ar' ? 'ابحث بالاسم أو البريد…' : 'Search by name or email…'
              }
              searchText={(u) => `${u.displayName} ${u.email} ${u.role}`}
              filterLabel={lang === 'ar' ? 'الدور' : 'Role'}
              filterOptions={ASSIGNABLE_ROLES.map((r) => ({
                value: r,
                label: formatRoleLabel(r),
              }))}
              filterValue={(u) => u.role}
              mobileTitle={(u) => (
                <div className="flex items-center gap-2.5">
                  <Avatar name={u.displayName} size="sm" tone="emerald" />
                  <div className="min-w-0">
                    <div className="truncate">{u.displayName}</div>
                    <div className="text-xs font-normal font-mono text-academy-subtle truncate">
                      {u.email}
                    </div>
                  </div>
                </div>
              )}
              emptyMessage={
                lang === 'ar' ? 'لا يوجد مستخدمون مطابقون للبحث.' : 'No matching users found.'
              }
            />
          )}

          {/* Certificates Tab */}
          {tab === 'certificates' && (
            <DataTable
              rows={certs}
              columns={certColumns}
              rowKey={(c) => c.verificationCode}
              searchPlaceholder={
                lang === 'ar' ? 'ابحث بالرمز أو اسم الطالب…' : 'Search code or recipient…'
              }
              searchText={(c) => `${c.verificationCode} ${c.studentFirstName} ${c.levelCode}`}
              filterLabel={lang === 'ar' ? 'الحالة' : 'Status'}
              filterOptions={[
                { value: 'valid', label: lang === 'ar' ? 'سارية' : 'Valid' },
                { value: 'revoked', label: lang === 'ar' ? 'ملغاة' : 'Revoked' },
              ]}
              filterValue={(c) => c.status}
              mobileTitle={(c) => c.studentFirstName}
              emptyMessage={
                lang === 'ar'
                  ? 'لم يتم إصدار شهادات بعد.'
                  : 'No certificates issued to the registry yet.'
              }
              toolbarEnd={
                <Button size="sm" variant="secondary" onClick={() => setCertModalOpen(true)}>
                  <Award className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إصدار شهادة' : 'Issue Certificate'}</span>
                </Button>
              }
            />
          )}

          {/* Support Tickets Tab */}
          {tab === 'tickets' && (
            <div className="space-y-4">
              <Tabs
                value={ticketFilter}
                onChange={setTicketFilter}
                options={[
                  { id: 'all', label: lang === 'ar' ? 'الكل' : 'All', count: tickets.length },
                  {
                    id: 'open',
                    label: lang === 'ar' ? 'مفتوحة' : 'Open',
                    count: tickets.filter((tk) => tk.status === 'open').length,
                  },
                  {
                    id: 'in_progress',
                    label: lang === 'ar' ? 'قيد المعالجة' : 'In Progress',
                    count: tickets.filter((tk) => tk.status === 'in_progress').length,
                  },
                  {
                    id: 'resolved',
                    label: lang === 'ar' ? 'مكتملة' : 'Resolved',
                    count: tickets.filter((tk) => tk.status === 'resolved').length,
                  },
                ]}
              />

              {filteredTickets.length === 0 ? (
                <EmptyState
                  icon={<LifeBuoy className="w-5 h-5" />}
                  title={lang === 'ar' ? 'لا توجد تذاكر دعم' : 'No support tickets'}
                  description={
                    lang === 'ar'
                      ? 'لا توجد تذاكر دعم مطابقة لهذا التصنيف حالياً.'
                      : 'There are no support tickets matching this filter right now.'
                  }
                />
              ) : (
                <div className="space-y-3">
                  {filteredTickets.map((tk) => (
                    <Card
                      key={tk.id}
                      padding="sm"
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-semibold text-sm text-academy-navy">{tk.subject}</h3>
                          <StatusText
                            tone={ticketStatusTone(tk.status)}
                            label={formatRoleLabel(tk.status)}
                          />
                        </div>
                        <p className="text-xs sm:text-sm text-academy-muted leading-relaxed">
                          {tk.message}
                        </p>
                      </div>
                      <Select
                        aria-label={`Status for ticket ${tk.subject}`}
                        value={tk.status}
                        onChange={async (e) => {
                          try {
                            await updateSupportTicketStatus(
                              tk.id,
                              e.target.value as SupportTicket['status']
                            );
                            await loadData();
                            notify('Ticket status updated.', 'info');
                          } catch {
                            notify('Could not update ticket status.', 'error');
                          }
                        }}
                        className="text-xs py-1.5 min-h-[36px] sm:w-44 shrink-0"
                      >
                        <option value="open">{lang === 'ar' ? 'مفتوحة' : 'Open'}</option>
                        <option value="in_progress">
                          {lang === 'ar' ? 'قيد المعالجة' : 'In Progress'}
                        </option>
                        <option value="resolved">{lang === 'ar' ? 'مكتملة' : 'Resolved'}</option>
                      </Select>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Audit Logs Tab */}
          {tab === 'audit' && (
            <DataTable
              rows={logs}
              columns={auditColumns}
              rowKey={(l) => l.id}
              pageSize={10}
              searchPlaceholder={lang === 'ar' ? 'ابحث في سجل التدقيق…' : 'Search audit events…'}
              searchText={(l) => `${l.action} ${l.entityType} ${l.entityId} ${l.summary}`}
              mobileTitle={(l) => (
                <span className="font-mono text-xs text-academy-emerald">{l.action}</span>
              )}
              emptyMessage={
                lang === 'ar' ? 'لا توجد سجلات تدقيق مطابقة.' : 'No audit log entries recorded.'
              }
            />
          )}
        </div>
      )}

      {/* Full CRUD Modals */}
      <ProgramFormModal
        open={progModalOpen}
        onClose={() => {
          setProgModalOpen(false);
          setEditingProgram(null);
        }}
        editing={editingProgram}
        onSubmit={handleProgramSubmit}
      />

      <CourseFormModal
        open={courseModalOpen}
        onClose={() => {
          setCourseModalOpen(false);
          setEditingCourse(null);
        }}
        editing={editingCourse}
        programs={programs}
        onSubmit={handleCourseSubmit}
      />

      <LessonFormModal
        open={lessonModalOpen}
        onClose={() => {
          setLessonModalOpen(false);
          setEditingLesson(null);
        }}
        editing={editingLesson}
        courses={courses}
        onSubmit={handleLessonSubmit}
      />

      <TeacherFormModal
        open={teacherModalOpen}
        onClose={() => {
          setTeacherModalOpen(false);
          setEditingTeacher(null);
        }}
        editing={editingTeacher}
        onSubmit={handleTeacherSubmit}
      />

      <PlanFormModal
        open={planModalOpen}
        onClose={() => {
          setPlanModalOpen(false);
          setEditingPlan(null);
        }}
        editing={editingPlan}
        onSubmit={handlePlanSubmit}
      />

      {/* Issue Certificate Modal */}
      <Modal
        open={certModalOpen}
        onClose={() => setCertModalOpen(false)}
        title={lang === 'ar' ? 'إصدار شهادة موثقة' : 'Issue Public Certificate'}
        subtitle={
          lang === 'ar'
            ? 'سيظهر رمز التحقق فوراً في أداة التحقق العامة بالموقع.'
            : 'The verification code becomes immediately searchable on the public verifier.'
        }
      >
        <form onSubmit={handleIssueCert} className="space-y-4">
          <Input
            id="cert-code"
            label={lang === 'ar' ? 'رمز التحقق' : 'Verification Code'}
            value={certCode}
            onChange={(e) => setCertCode(e.target.value)}
            className="font-mono uppercase"
            required
          />
          <Input
            id="cert-recipient"
            label={lang === 'ar' ? 'الاسم الأول للمستفيد' : 'Recipient First Name'}
            placeholder={lang === 'ar' ? 'مثال: سارة' : 'e.g., Sarah'}
            value={certFirstName}
            onChange={(e) => setCertFirstName(e.target.value)}
            required
          />
          <Select
            id="cert-level"
            label={lang === 'ar' ? 'مستوى CEFR' : 'CEFR Level'}
            value={certLevel}
            onChange={(e) => setCertLevel(e.target.value as CefrLevel)}
          >
            {CEFR_LEVELS.map((l) => (
              <option key={l} value={l}>
                CEFR {l}
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCertModalOpen(false)}
            >
              {lang === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button type="submit" variant="secondary" size="sm">
              {lang === 'ar' ? 'إصدار الشهادة' : 'Issue Certificate'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Safe In-Page Delete Confirmation */}
      <DeleteConfirmModal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title={pendingDelete?.title || ''}
        description={pendingDelete?.description || ''}
        onConfirm={pendingDelete?.onConfirm || (async () => {})}
      />
    </PortalShell>
  );
}
