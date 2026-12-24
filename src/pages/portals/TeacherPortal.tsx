import { useCallback, useEffect, useState } from 'react';
import { Calendar, ClipboardList, FileText, Users, Video } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { auth } from '@/src/lib/firebase';
import {
  createAssignment,
  fetchAssignedStudentsForTeacher,
  fetchAssignments,
  fetchBookings,
  gradeAssignment,
  submitLessonReport,
} from '@/src/services/academyService';
import type {
  Assignment,
  AttendanceStatus,
  Booking,
  PortalView,
  StudentProfile,
  UserAccount,
} from '@/src/types/academy';
import { PortalShell, type PortalNavItem } from '@/src/components/layout/PortalShell';
import { SandboxClassroomModal } from '@/src/components/classroom/SandboxClassroomModal';
import { AttachmentPreview } from '@/src/components/ui/AttachmentPreview';
import {
  Button,
  EmptyState,
  formatUtcForTimezone,
  Modal,
  SkeletonRows,
  useToast,
} from '@/src/components/ui/AcademyUI';
import {
  Avatar,
  Card,
  Input,
  Select,
  StatStrip,
  StatusText,
  Textarea,
} from '@/src/components/ui/FormPrimitives';

interface TeacherPortalProps {
  account: UserAccount;
  isAdmin: boolean;
  activePortal: PortalView;
  onSwitchPortal: (next: PortalView) => void;
  onGoHome: () => void;
  onSignOut: () => void;
}

const SKILL_OPTIONS = ['Reading', 'Listening', 'Speaking', 'Writing', 'Grammar', 'Vocabulary'];

export function TeacherPortal({
  account,
  isAdmin,
  activePortal,
  onSwitchPortal,
  onGoHome,
  onSignOut,
}: TeacherPortalProps) {
  const { lang } = useI18n();
  const { notify } = useToast();
  const [tab, setTab] = useState('schedule');
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  const [activeRoom, setActiveRoom] = useState<Booking | null>(null);

  // Structured TS-006 Lesson Report State (serialized into existing Firestore fields)
  const [reportTarget, setReportTarget] = useState<Booking | null>(null);
  const [attendance, setAttendance] = useState<AttendanceStatus>('present');
  const [reportTopic, setReportTopic] = useState('');
  const [reportSkills, setReportSkills] = useState<string[]>(['Reading', 'Speaking']);
  const [reportVocab, setReportVocab] = useState('');
  const [reportEngagement, setReportEngagement] = useState('High — active participation');
  const [lessonSummary, setLessonSummary] = useState('');
  const [reportHomework, setReportHomework] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [reportBusy, setReportBusy] = useState(false);

  const [asgModalOpen, setAsgModalOpen] = useState(false);
  const [asgStudentUid, setAsgStudentUid] = useState('');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgInstructions, setAsgInstructions] = useState('');

  const [gradeTarget, setGradeTarget] = useState<Assignment | null>(null);
  const [gradeValue, setGradeValue] = useState('90');
  const [feedback, setFeedback] = useState('');

  const loadData = useCallback(async () => {
    if (!auth.currentUser || auth.currentUser.uid !== account.uid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [bkg, stu, asg] = await Promise.all([
        fetchBookings(account.uid, isAdmin ? 'admin' : 'teacher'),
        fetchAssignedStudentsForTeacher(account.uid, isAdmin),
        fetchAssignments(account.uid, isAdmin ? 'admin' : 'teacher'),
      ]);
      setBookings(bkg);
      setStudents(stu);
      setAssignments(asg);
      if (stu.length > 0) setAsgStudentUid((prev) => prev || stu[0].userUid);
    } catch {
      notify('Could not load teacher schedule.', 'error');
    } finally {
      setLoading(false);
    }
  }, [account.uid, isAdmin, notify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openReportModal = (b: Booking) => {
    setReportTarget(b);
    setAttendance(
      b.attendanceStatus === 'unmarked' ? 'present' : b.attendanceStatus || 'present'
    );
    setReportTopic(b.lessonTitle || '');
    setReportSkills(['Reading', 'Speaking']);
    setReportVocab('');
    setReportEngagement('High — active participation');
    setLessonSummary(b.lessonSummary || '');
    setReportHomework('');
    setRecommendations(b.recommendations || '');
  };

  const toggleSkill = (skill: string) => {
    setReportSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    setReportBusy(true);
    const lines = [
      reportTopic.trim() ? `Topic: ${reportTopic.trim()}` : '',
      reportSkills.length > 0 ? `Skills: ${reportSkills.join(', ')}` : '',
      reportVocab.trim() ? `New Vocabulary: ${reportVocab.trim()}` : '',
      `Engagement: ${reportEngagement}`,
      lessonSummary.trim()
        ? `Notes: ${lessonSummary.trim()}`
        : 'Notes: Completed lesson practice and vocabulary drill.',
      reportHomework.trim() ? `Homework: ${reportHomework.trim()}` : '',
    ].filter(Boolean);

    try {
      await submitLessonReport({
        bookingId: reportTarget.id,
        status: attendance === 'absent' ? 'no_show' : 'completed',
        attendanceStatus: attendance,
        lessonSummary: lines.join('\n'),
        recommendations:
          recommendations.trim() || 'Review lesson flashcards before next live class.',
      });
      setReportTarget(null);
      setLessonSummary('');
      setRecommendations('');
      await loadData();
      notify('Attendance & structured lesson report saved.', 'success');
    } catch {
      notify('Could not save lesson report.', 'error');
    } finally {
      setReportBusy(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asgStudentUid || !asgTitle.trim()) return;
    try {
      const due = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);
      await createAssignment({
        studentUid: asgStudentUid,
        teacherUid: account.uid,
        titleEn: asgTitle.trim(),
        instructions:
          asgInstructions.trim() ||
          'Write 3 Modern Standard Arabic sentences using lesson vocabulary.',
        dueAt: due,
      });
      setAsgModalOpen(false);
      setAsgTitle('');
      setAsgInstructions('');
      await loadData();
      notify('Assignment created for student.', 'success');
    } catch {
      notify('Failed to create assignment.', 'error');
    }
  };

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradeTarget) return;
    try {
      await gradeAssignment(
        gradeTarget.id,
        Number(gradeValue) || 85,
        feedback.trim() || 'Well done!'
      );
      setGradeTarget(null);
      setFeedback('');
      await loadData();
      notify('Assignment graded & feedback sent.', 'success');
    } catch {
      notify('Failed to grade assignment.', 'error');
    }
  };

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const submittedCount = assignments.filter((a) => a.status === 'submitted').length;
  const completedReportsCount = bookings.filter((b) => Boolean(b.lessonSummary)).length;
  const unmarkedConfirmedBookings = bookings.filter(
    (b) => b.status === 'confirmed' && (!b.attendanceStatus || b.attendanceStatus === 'unmarked')
  );
  const pendingSubmissions = assignments.filter((a) => a.status === 'submitted');
  const hasActionItems = unmarkedConfirmedBookings.length > 0 || pendingSubmissions.length > 0;

  const navItems: PortalNavItem[] = [
    {
      id: 'schedule',
      label: lang === 'ar' ? 'الجدول والحصص' : 'Schedule & Classes',
      icon: <Calendar className="w-4 h-4" />,
      badge: confirmedCount,
    },
    {
      id: 'students',
      label: lang === 'ar' ? 'الطلاب المكلف بهم' : 'Assigned Students',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'grading',
      label: lang === 'ar' ? 'الواجبات والتصحيح' : 'Assignments & Grading',
      icon: <ClipboardList className="w-4 h-4" />,
      badge: submittedCount,
    },
  ];

  return (
    <PortalShell
      portalTitle={lang === 'ar' ? 'بوابة المعلم' : 'Teacher Portal'}
      portalSubtitle={lang === 'ar' ? 'التدريس والتقييم' : 'Instruction & Reports'}
      activePortal={activePortal}
      isAdmin={isAdmin}
      onSwitchPortal={onSwitchPortal}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      userName={account.displayName}
      onGoHome={onGoHome}
      onSignOut={onSignOut}
      headerAction={
        <Button variant="secondary" size="sm" onClick={() => setAsgModalOpen(true)}>
          New Assignment
        </Button>
      }
    >
      {loading ? (
        <SkeletonRows count={4} />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-academy-navy tracking-tight">
                {lang === 'ar' ? 'لوحة عمل المعلم' : 'Educator Workspace'}
              </h1>
              <p className="text-xs sm:text-sm text-academy-subtle mt-1">
                {isAdmin
                  ? 'Viewing all academy classes & students under Admin Supervisor oversight.'
                  : 'Scoped strictly to your assigned students and live class schedule.'}
              </p>
            </div>
            <div className="lg:hidden">
              <Button variant="secondary" size="sm" onClick={() => setAsgModalOpen(true)}>
                New Assignment
              </Button>
            </div>
          </div>

          <StatStrip
            items={[
              {
                label: lang === 'ar' ? 'حصص مؤكدة' : 'Upcoming Classes',
                value: confirmedCount,
                tone: 'emerald',
              },
              {
                label: lang === 'ar' ? 'الطلاب المسندون' : 'Assigned Students',
                value: students.length,
              },
              {
                label: lang === 'ar' ? 'واجبات بانتظار التصحيح' : 'Grading Queue',
                value: submittedCount,
                tone: submittedCount > 0 ? 'gold' : 'navy',
              },
              {
                label: lang === 'ar' ? 'التقارير المكتملة' : 'Lesson Reports',
                value: completedReportsCount,
              },
            ]}
          />

          {/* TS-007 Action-Focused Educator Queue (only when real items exist) */}
          {hasActionItems && (
            <Card className="space-y-3 border-academy-emerald/35">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-academy-navy">
                  {lang === 'ar' ? 'مهام تتطلب إجراءً' : 'Needs Your Action'}
                </h2>
                <span className="text-xs font-mono tabular-nums text-academy-subtle">
                  {unmarkedConfirmedBookings.length + pendingSubmissions.length}{' '}
                  {lang === 'ar' ? 'عنصر' : 'item(s)'}
                </span>
              </div>
              <div className="divide-y divide-academy-border">
                {unmarkedConfirmedBookings.slice(0, 2).map((b) => (
                  <div
                    key={b.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-academy-navy truncate">
                        {b.lessonTitle || 'MSA Live Session'} · {b.studentName || 'Student'}
                      </div>
                      <div className="text-xs text-academy-subtle">
                        {formatUtcForTimezone(b.startAtIso, account.timezone)} ·{' '}
                        {lang === 'ar' ? 'بانتظار الحضور والتقرير' : 'Attendance & report pending'}
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" variant="secondary" onClick={() => setActiveRoom(b)}>
                        {lang === 'ar' ? 'دخول الغرفة' : 'Launch Room'}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => openReportModal(b)}>
                        {lang === 'ar' ? 'التقرير' : 'Report'}
                      </Button>
                    </div>
                  </div>
                ))}
                {pendingSubmissions.slice(0, 2).map((a) => (
                  <div
                    key={a.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-academy-navy truncate">
                        {a.titleEn}
                      </div>
                      <div className="text-xs text-academy-subtle">
                        {lang === 'ar' ? 'واجب مسلّم بانتظار التقييم' : 'Submitted assignment awaiting grade'}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setTab('grading');
                        setGradeTarget(a);
                      }}
                    >
                      {lang === 'ar' ? 'تصحيح' : 'Grade'}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Schedule & Classes */}
          {tab === 'schedule' &&
            (bookings.length === 0 ? (
              <EmptyState
                icon={<Calendar className="w-5 h-5" />}
                title={lang === 'ar' ? 'لا توجد حصص مجدولة' : 'No scheduled classes'}
                description="Booked 1-to-1 and group MSA classes appear here in your local timezone."
              />
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <Card
                    key={b.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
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
                          {b.bookingType === 'group' ? 'Group' : '1-to-1'}
                        </span>
                        <span className="text-academy-border-strong">·</span>
                        <span className="text-academy-subtle">
                          Attendance: {b.attendanceStatus || 'unmarked'}
                        </span>
                      </div>
                      <h3 className="font-semibold text-academy-navy text-base">
                        {b.lessonTitle || 'MSA Live Session'}
                      </h3>
                      <p className="text-xs text-academy-muted">
                        Student: {b.studentName || b.studentUid.slice(0, 8)} ·{' '}
                        {formatUtcForTimezone(b.startAtIso, account.timezone)}
                      </p>
                      {b.lessonSummary && (
                        <p className="text-xs text-academy-ink pt-2.5 border-t border-academy-border mt-2 whitespace-pre-line leading-relaxed">
                          {b.lessonSummary}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <Button size="sm" variant="secondary" onClick={() => setActiveRoom(b)}>
                        <Video className="w-3.5 h-3.5" />
                        <span>Launch Room</span>
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => openReportModal(b)}>
                        <FileText className="w-3.5 h-3.5" />
                        <span>Lesson Report</span>
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ))}

          {/* Assigned Students */}
          {tab === 'students' &&
            (students.length === 0 ? (
              <EmptyState
                icon={<Users className="w-5 h-5" />}
                title={lang === 'ar' ? 'لا يوجد طلاب مسندون' : 'No assigned students'}
                description="Students assigned to you by the Academic Supervisor will appear here."
              />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {students.map((s) => (
                  <Card key={s.id} className="space-y-4">
                    <div className="flex items-center gap-3.5">
                      <Avatar name={s.displayName} tone="emerald" />
                      <div className="min-w-0">
                        <div className="font-semibold text-academy-navy truncate">
                          {s.displayName}
                        </div>
                        <div className="text-xs font-mono text-academy-emerald">
                          {s.studentType} · CEFR {s.currentLevel}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-academy-muted leading-relaxed">
                      {s.learningGoal || 'Modern Standard Arabic'}
                    </p>
                  </Card>
                ))}
              </div>
            ))}

          {/* Grading Queue */}
          {tab === 'grading' &&
            (assignments.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="w-5 h-5" />}
                title={lang === 'ar' ? 'لا توجد واجبات حالياً' : 'No assignments yet'}
                description="Create homework assignments to track reading and writing progress."
                action={
                  <Button variant="secondary" size="sm" onClick={() => setAsgModalOpen(true)}>
                    Create Assignment
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {assignments.map((a) => (
                  <Card key={a.id} className="space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-academy-navy">{a.titleEn}</h3>
                      <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                        <StatusText
                          tone={
                            a.status === 'graded'
                              ? 'success'
                              : a.status === 'submitted'
                              ? 'warning'
                              : 'neutral'
                          }
                          label={a.status}
                        />
                        {a.grade !== undefined && (
                          <span className="font-semibold text-academy-navy">· {a.grade}/100</span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-academy-muted leading-relaxed">
                      {a.instructions}
                    </p>
                    {a.submissionText && (
                      <div className="bg-academy-canvas border border-academy-border rounded-[12px] p-4 text-base font-arabic-content text-academy-navy">
                        {a.submissionText}
                      </div>
                    )}
                    {(a.attachmentAssetId || a.attachmentUrl) && (
                      <AttachmentPreview
                        assetId={a.attachmentAssetId}
                        url={a.attachmentUrl}
                        name={a.attachmentName}
                        mimeType={a.attachmentMime}
                      />
                    )}
                    {a.status === 'submitted' && (
                      <div>
                        <Button size="sm" variant="secondary" onClick={() => setGradeTarget(a)}>
                          Grade Submission
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            ))}
        </div>
      )}

      {/* Structured TS-006 Lesson Report Modal */}
      <Modal
        open={reportTarget !== null}
        onClose={() => setReportTarget(null)}
        title="Structured Post-Lesson Report"
        subtitle={
          reportTarget
            ? `${reportTarget.studentName || 'Student'} · ${formatUtcForTimezone(
                reportTarget.startAtIso,
                account.timezone
              )}`
            : undefined
        }
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSaveReport} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Select
              label="Attendance Status"
              value={attendance}
              onChange={(e) => setAttendance(e.target.value as AttendanceStatus)}
            >
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent (No-show)</option>
            </Select>
            <Select
              label="Engagement Level"
              value={reportEngagement}
              onChange={(e) => setReportEngagement(e.target.value)}
            >
              <option value="High — active participation">High — active participation</option>
              <option value="Steady — attentive & responsive">Steady — attentive & responsive</option>
              <option value="Developing — needs extra prompting">Developing — needs extra prompting</option>
            </Select>
          </div>

          <Input
            label="Lesson Topic Covered"
            type="text"
            value={reportTopic}
            onChange={(e) => setReportTopic(e.target.value)}
            placeholder="e.g., Greetings & Nominal Sentences"
          />

          <div className="space-y-2">
            <div className="text-xs font-medium text-academy-muted">Skills Practiced</div>
            <div className="flex flex-wrap gap-2">
              {SKILL_OPTIONS.map((skill) => {
                const active = reportSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`px-3 py-1.5 rounded-[10px] text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-academy-emerald text-white border-academy-emerald'
                        : 'bg-academy-canvas text-academy-muted border-academy-border hover:text-academy-navy'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          <Input
            label="New Vocabulary Introduced"
            type="text"
            value={reportVocab}
            onChange={(e) => setReportVocab(e.target.value)}
            placeholder="مثال: مَدْرَسَة، كِتَاب، طَالِب"
          />

          <Textarea
            label="Performance Notes & Pronunciation Feedback"
            rows={3}
            value={lessonSummary}
            onChange={(e) => setLessonSummary(e.target.value)}
            placeholder="Strengths observed, errors to review…"
          />

          <Input
            label="Assigned Homework"
            type="text"
            value={reportHomework}
            onChange={(e) => setReportHomework(e.target.value)}
            placeholder="Practice reading passage aloud twice…"
          />

          <Input
            label="Next-Class Recommendations"
            type="text"
            value={recommendations}
            onChange={(e) => setRecommendations(e.target.value)}
            placeholder="Review Lesson 2 flashcards before next session…"
          />

          <div className="pt-3 border-t border-academy-border flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setReportTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary" size="sm" disabled={reportBusy}>
              {reportBusy ? 'Saving…' : 'Publish Lesson Report'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* New Assignment Modal */}
      <Modal
        open={asgModalOpen}
        onClose={() => setAsgModalOpen(false)}
        title="Assign Homework"
      >
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <Select
            label="Student"
            value={asgStudentUid}
            onChange={(e) => setAsgStudentUid(e.target.value)}
          >
            <option value={account.uid}>Self Test Student ({account.displayName})</option>
            {students.map((s) => (
              <option key={s.id} value={s.userUid}>
                {s.displayName}
              </option>
            ))}
          </Select>
          <Input
            label="Title"
            type="text"
            value={asgTitle}
            onChange={(e) => setAsgTitle(e.target.value)}
            placeholder="Write 3 formal introduction sentences"
          />
          <Textarea
            label="Instructions"
            rows={3}
            value={asgInstructions}
            onChange={(e) => setAsgInstructions(e.target.value)}
          />
          <div className="pt-3 border-t border-academy-border flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setAsgModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary" size="sm">
              Create Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Grade Assignment Modal */}
      <Modal
        open={gradeTarget !== null}
        onClose={() => setGradeTarget(null)}
        title="Grade Assignment"
      >
        <form onSubmit={handleSaveGrade} className="space-y-4">
          <Input
            label="Score (0–100)"
            type="number"
            min={0}
            max={100}
            value={gradeValue}
            onChange={(e) => setGradeValue(e.target.value)}
            className="font-mono"
          />
          <Textarea
            label="Teacher Feedback"
            rows={3}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Clear, encouraging academic notes…"
          />
          <div className="pt-3 border-t border-academy-border flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setGradeTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary" size="sm">
              Submit Grade
            </Button>
          </div>
        </form>
      </Modal>

      <SandboxClassroomModal
        booking={activeRoom}
        participantName={account.displayName}
        roleLabel="Teacher"
        onClose={() => setActiveRoom(null)}
      />
    </PortalShell>
  );
}
