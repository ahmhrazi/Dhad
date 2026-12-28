import { useCallback, useEffect, useState } from 'react';
import { Calendar, CreditCard, LayoutDashboard, Plus, ShieldCheck, Users } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { auth } from '@/src/lib/firebase';
import {
  createStudentProfile,
  fetchBookings,
  fetchEntitlements,
  fetchOrders,
  fetchStudentsForUser,
  promoteStudentToParentIfEligible,
  updateChildConsent,
} from '@/src/services/academyService';
import { CheckoutModal } from '@/src/components/billing/CheckoutModal';
import { getTeacherAvatarFallback, SEED_PLANS, SEED_PUBLIC_TEACHERS } from '@/src/data/seedCatalog';
import {
  CEFR_LEVELS,
  childProfileInputSchema,
  type Booking,
  type CefrLevel,
  type Entitlement,
  type Order,
  type Plan,
  type PortalView,
  type PublicTeacher,
  type StudentProfile,
  type UserAccount,
} from '@/src/types/academy';
import { PortalShell, type PortalNavItem } from '@/src/components/layout/PortalShell';
import {
  Button,
  EmptyState,
  formatUtcForTimezone,
  Modal,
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
  Switch,
  Textarea,
} from '@/src/components/ui/FormPrimitives';
import { DataTable } from '@/src/components/ui/DataTable';

interface ParentPortalProps {
  account: UserAccount;
  plans: Plan[];
  teachers: PublicTeacher[];
  isAdmin: boolean;
  activePortal: PortalView;
  onSwitchPortal: (next: PortalView) => void;
  onGoHome: () => void;
  onSignOut: () => void;
}

export function ParentPortal({
  account,
  plans,
  teachers,
  isAdmin,
  activePortal,
  onSwitchPortal,
  onGoHome,
  onSignOut,
}: ParentPortalProps) {
  const { lang, t } = useI18n();
  const { notify } = useToast();
  const [tab, setTab] = useState('children');
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<StudentProfile[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string>('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [childName, setChildName] = useState('');
  const [childLevel, setChildLevel] = useState<CefrLevel>('Pre-A1');
  const [childGoal, setChildGoal] = useState('Build joyful MSA reading and speaking habits.');
  const [childConsent, setChildConsent] = useState(true);
  const [saving, setSaving] = useState(false);

  const [checkoutPlan, setCheckoutPlan] = useState<Plan | null>(null);

  const displayPlans = plans.length > 0 ? plans : SEED_PLANS;
  const displayTeachers = teachers.length > 0 ? teachers : SEED_PUBLIC_TEACHERS;

  const loadData = useCallback(async () => {
    if (!auth.currentUser || auth.currentUser.uid !== account.uid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [stu, bkg, ord, ent] = await Promise.all([
        fetchStudentsForUser(account.uid, false),
        fetchBookings(account.uid, 'student'),
        fetchOrders(account.uid, false),
        fetchEntitlements(account.uid, false),
      ]);
      const childRecords = stu.filter(
        (s) => s.studentType === 'child' || s.parentUid === account.uid
      );
      setChildren(childRecords);
      if (childRecords.length > 0) {
        setSelectedChildId((prev) => prev || childRecords[0].id);
      }
      setBookings(bkg);
      setOrders(ord);
      setEntitlements(ent);
    } catch {
      notify('Could not load parent portal records.', 'error');
    } finally {
      setLoading(false);
    }
  }, [account.uid, notify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const activeChild = children.find((c) => c.id === selectedChildId) || children[0];

  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = childProfileInputSchema.safeParse({
      displayName: childName,
      nativeLanguage: account.nativeLanguage || 'English',
      timezone: account.timezone || 'UTC',
      learningGoal: childGoal,
      consentGranted: childConsent,
    });
    if (!parsed.success) {
      notify(parsed.error.issues[0]?.message || 'Check child profile fields.', 'error');
      return;
    }
    setSaving(true);
    try {
      const newId = await createStudentProfile({
        userUid: account.uid,
        parentUid: account.uid,
        displayName: parsed.data.displayName,
        studentType: 'child',
        currentLevel: childLevel,
        programId: 'prog_msa_kids',
        timezone: parsed.data.timezone,
        nativeLanguage: parsed.data.nativeLanguage,
        learningGoal: parsed.data.learningGoal,
        consentStatus: 'granted',
      });
      if (account.role === 'student') {
        await promoteStudentToParentIfEligible(account.uid);
      }
      setAddModalOpen(false);
      setChildName('');
      setSelectedChildId(newId);
      await loadData();
      notify(lang === 'ar' ? 'تمت إضافة ملف الطفل بنجاح.' : 'Child learner linked.', 'success');
    } catch {
      notify('Failed to create child profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleConsent = async (child: StudentProfile) => {
    const next = child.consentStatus === 'granted' ? 'pending' : 'granted';
    try {
      await updateChildConsent(child.id, next);
      await loadData();
      notify(`Consent status updated to ${next}.`, 'info');
    } catch {
      notify('Could not update consent.', 'error');
    }
  };

  const navItems: PortalNavItem[] = [
    {
      id: 'children',
      label: lang === 'ar' ? 'الأبناء والمتابعة' : 'Children Overview',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'attendance',
      label: lang === 'ar' ? 'الحضور والتقارير' : 'Attendance & Reports',
      icon: <Calendar className="w-4 h-4" />,
    },
    {
      id: 'consent',
      label: lang === 'ar' ? 'الموافقات والأمان' : 'Safety & Consent',
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    { id: 'billing', label: t.billing, icon: <CreditCard className="w-4 h-4" /> },
  ];

  const activeEntitlementsCount = entitlements.filter((e) => e.status === 'active').length;

  return (
    <PortalShell
      portalTitle={lang === 'ar' ? 'بوابة ولي الأمر' : 'Parent Portal'}
      portalSubtitle={lang === 'ar' ? 'إشراف ومتابعة الأبناء' : 'Family Oversight'}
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
        <Button variant="secondary" size="sm" onClick={() => setAddModalOpen(true)}>
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إضافة طفل' : 'Link Child'}</span>
        </Button>
      }
    >
      {loading ? (
        <SkeletonRows count={3} />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-academy-navy tracking-tight">
                {lang === 'ar' ? 'متابعة تعليم الأبناء' : 'Family Learning Oversight'}
              </h1>
              <p className="text-xs sm:text-sm text-academy-subtle mt-1">
                {lang === 'ar'
                  ? 'بيانات الدفع والموافقات محصورة بحساب ولي الأمر ولا تظهر داخل واجهة الطفل.'
                  : 'Billing and consent remain strictly scoped to your parent account.'}
              </p>
            </div>
            <div className="lg:hidden">
              <Button variant="secondary" size="sm" onClick={() => setAddModalOpen(true)}>
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إضافة طفل' : 'Link Child'}</span>
              </Button>
            </div>
          </div>

          {/* Visual Child Switcher */}
          {children.length > 0 && (
            <div className="flex flex-wrap gap-2.5">
              {children.map((c) => {
                const selected = activeChild?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedChildId(c.id)}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-[14px] border text-start transition-all duration-150 cursor-pointer ${
                      selected
                        ? 'border-academy-navy bg-academy-navy text-white shadow-[var(--shadow-soft)]'
                        : 'border-academy-border bg-academy-surface text-academy-navy hover:border-academy-border-strong'
                    }`}
                  >
                    <Avatar
                      name={c.displayName}
                      size="sm"
                      tone={selected ? 'emerald' : 'navy'}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold leading-tight truncate">
                        {c.displayName}
                      </div>
                      <div
                        className={`text-[11px] font-mono ${
                          selected ? 'text-white/75' : 'text-academy-subtle'
                        }`}
                      >
                        CEFR {c.currentLevel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Children Overview */}
          {tab === 'children' &&
            (children.length === 0 ? (
              <EmptyState
                icon={<LayoutDashboard className="w-5 h-5" />}
                title={lang === 'ar' ? 'لم تتم إضافة طفل بعد' : 'No linked children yet'}
                description={
                  lang === 'ar'
                    ? 'أضف ملف طفلك مع تأكيد الموافقة لبدء مسار الفصحى للأطفال.'
                    : 'Link your first child learner profile with explicit parental consent.'
                }
                action={
                  <Button variant="secondary" size="sm" onClick={() => setAddModalOpen(true)}>
                    {lang === 'ar' ? 'إضافة طفل الآن' : 'Link Child Profile'}
                  </Button>
                }
              />
            ) : activeChild ? (
              <div className="space-y-6">
                <StatStrip
                  items={[
                    {
                      label: 'Student Code',
                      value: activeChild.studentCode || activeChild.id.slice(0, 8).toUpperCase(),
                    },
                    {
                      label: 'CEFR Level',
                      value: activeChild.currentLevel,
                      helper: 'MSA Foundations for Kids',
                      tone: 'emerald',
                    },
                    {
                      label: 'Consent Status',
                      value:
                        activeChild.consentStatus === 'granted' ? 'Granted' : 'Pending',
                      helper: 'Billing hidden from child UI',
                      tone: activeChild.consentStatus === 'granted' ? 'emerald' : 'gold',
                    },
                    {
                      label: 'Active Entitlements',
                      value: activeEntitlementsCount,
                    },
                  ]}
                />

                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="space-y-2">
                    <div className="text-xs font-medium text-academy-subtle">
                      {lang === 'ar' ? 'الهدف التعليمي' : 'Learning Goal'}
                    </div>
                    <p className="text-sm text-academy-navy leading-relaxed">
                      {activeChild.learningGoal}
                    </p>
                  </Card>

                  <Card className="space-y-2">
                    <div className="text-xs font-medium text-academy-subtle">
                      {lang === 'ar' ? 'المعلم المعيّن للطفل' : 'Assigned Educator'}
                    </div>
                    {(() => {
                      const assignedUid = activeChild.assignedTeacherUid || '';
                      const assignedCard = assignedUid
                        ? displayTeachers.find(
                            (tc) => tc.linkedTeacherUid === assignedUid || tc.id === assignedUid
                          )
                        : undefined;
                      if (!assignedUid) {
                        return (
                          <p className="text-sm text-academy-muted leading-relaxed">
                            {lang === 'ar'
                              ? 'بانتظار تعيين معلم من إدارة الأكاديمية.'
                              : 'Pending educator assignment by academy administration.'}
                          </p>
                        );
                      }
                      const avatar = assignedCard ? getTeacherAvatarFallback(assignedCard) : null;
                      return (
                        <div className="flex items-center gap-3 pt-0.5">
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={assignedCard?.displayName || 'Educator'}
                              className="w-10 h-10 rounded-[10px] object-cover object-top border border-academy-border shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <Avatar
                              name={assignedCard?.displayName || 'Educator'}
                              size="sm"
                              tone="emerald"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-academy-navy truncate">
                              {assignedCard
                                ? assignedCard.displayName
                                : lang === 'ar'
                                ? 'معلم معيّن من الإدارة'
                                : 'Educator assigned'}
                            </div>
                            {assignedCard && (
                              <div className="text-xs text-academy-subtle truncate">
                                {lang === 'ar' ? assignedCard.titleAr : assignedCard.titleEn}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </Card>
                </div>
              </div>
            ) : null)}

          {/* Attendance & Teacher Reports */}
          {tab === 'attendance' && (
            <Card padding="none" className="overflow-hidden">
              <div className="px-6 py-4 border-b border-academy-border font-semibold text-sm text-academy-navy">
                {lang === 'ar'
                  ? 'سجل الحضور وتقارير المعلمين'
                  : 'Attendance & Teacher Lesson Reports'}
              </div>
              {bookings.length === 0 ? (
                <p className="p-8 text-sm text-academy-subtle text-center">
                  No live class reports recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-academy-border">
                  {bookings.map((b) => (
                    <div key={b.id} className="p-5 sm:p-6 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 font-mono">
                          <StatusText
                            tone={
                              b.attendanceStatus === 'present'
                                ? 'success'
                                : b.attendanceStatus === 'absent'
                                ? 'error'
                                : 'neutral'
                            }
                            label={b.attendanceStatus || 'unmarked'}
                          />
                          <span className="text-academy-border-strong">·</span>
                          <span className="text-academy-subtle">{b.status}</span>
                        </div>
                        <span className="text-academy-subtle font-mono tabular-nums">
                          {formatUtcForTimezone(b.startAtIso, account.timezone)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={b.teacherName || 'Educator'} size="sm" />
                        <div className="min-w-0">
                          <div className="font-semibold text-sm sm:text-base text-academy-navy truncate">
                            {b.lessonTitle || 'MSA Session'}
                          </div>
                          <div className="text-xs text-academy-muted">
                            {lang === 'ar' ? 'المعلم: ' : 'Teacher: '}
                            {b.teacherName}
                          </div>
                        </div>
                      </div>
                      {b.lessonSummary || b.recommendations ? (
                        <div className="grid md:grid-cols-2 gap-3 mt-2 text-xs">
                          {b.lessonSummary && (
                            <div className="text-academy-ink bg-academy-canvas border border-academy-border rounded-[12px] p-3.5 whitespace-pre-line leading-relaxed">
                              <div className="font-semibold text-academy-navy mb-1">
                                {lang === 'ar' ? 'تقرير الحصة' : 'Lesson Summary'}
                              </div>
                              {b.lessonSummary}
                            </div>
                          )}
                          {b.recommendations && (
                            <div className="text-academy-ink bg-academy-canvas border border-academy-border rounded-[12px] p-3.5 leading-relaxed">
                              <div className="font-semibold text-academy-emerald mb-1">
                                {lang === 'ar'
                                  ? 'توصيات للحصة القادمة'
                                  : 'Next-Class Recommendations'}
                              </div>
                              {b.recommendations}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-academy-subtle italic">
                          Teacher report pending after session completion.
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* Safety & Consent */}
          {tab === 'consent' && (
            <div className="space-y-4">
              {children.length === 0 ? (
                <Card>
                  <p className="text-sm text-academy-muted">
                    Link a child profile first to manage safety toggles.
                  </p>
                </Card>
              ) : (
                children.map((c) => (
                  <Card key={c.id} className="space-y-4">
                    <div className="flex items-center gap-3 pb-3 border-b border-academy-border">
                      <Avatar name={c.displayName} size="sm" tone="emerald" />
                      <div>
                        <h3 className="font-semibold text-academy-navy text-sm">{c.displayName}</h3>
                        <p className="text-xs text-academy-subtle">
                          canManageBilling: false · canManageAccount: false
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={c.consentStatus === 'granted'}
                      onChange={() => handleToggleConsent(c)}
                      label={lang === 'ar' ? 'موافقة ولي الأمر الفعّالة' : 'Active Parental Consent'}
                      description="Allows this child profile to join academy-assigned lessons while keeping all billing and account settings hidden."
                    />
                  </Card>
                ))
              )}
            </div>
          )}

          {/* Family Billing (Parent Only) */}
          {tab === 'billing' && (
            <div className="space-y-6">
              <Alert tone="warning" title="Sandbox Commerce Mode">
                {t.sandboxNotice} · Active entitlements:{' '}
                <span className="font-mono tabular-nums font-semibold">
                  {activeEntitlementsCount}
                </span>
              </Alert>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {displayPlans.map((p) => (
                  <Card key={p.id} className="flex flex-col justify-between gap-5">
                    <div className="space-y-1">
                      <div className="font-semibold text-sm text-academy-navy">{p.nameEn}</div>
                      <div className="text-2xl font-mono tabular-nums font-semibold text-academy-navy">
                        ${p.priceUsd}
                      </div>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => setCheckoutPlan(p)}>
                      Enroll (Sandbox)
                    </Button>
                  </Card>
                ))}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-academy-navy">Family Orders</h3>
                <DataTable
                  rows={orders}
                  rowKey={(o) => o.id}
                  searchPlaceholder="Search family orders…"
                  searchText={(o) => `${o.orderNumber} ${o.planName || ''} ${o.status}`}
                  emptyMessage="No family orders recorded yet."
                  mobileTitle={(o) => o.orderNumber}
                  columns={[
                    {
                      key: 'orderNumber',
                      header: 'Invoice',
                      render: (o) => (
                        <span className="font-mono tabular-nums text-xs text-academy-navy">
                          {o.orderNumber}
                        </span>
                      ),
                    },
                    {
                      key: 'planName',
                      header: 'Plan',
                      render: (o) => o.planName || o.planId,
                    },
                    {
                      key: 'total',
                      header: 'Total',
                      align: 'end',
                      render: (o) => (
                        <span className="font-mono tabular-nums font-medium">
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
        </div>
      )}

      {/* Link Child Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Link Child Profile"
      >
        <form onSubmit={handleAddChild} className="space-y-4">
          <Input
            label="Child First Name"
            type="text"
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            placeholder="e.g., Layla"
          />
          <Select
            label="Starting Level"
            value={childLevel}
            onChange={(e) => setChildLevel(e.target.value as CefrLevel)}
          >
            {CEFR_LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>
          <Textarea
            label="Learning Goal"
            rows={2}
            value={childGoal}
            onChange={(e) => setChildGoal(e.target.value)}
          />
          <label className="flex items-start gap-2.5 text-xs text-academy-muted cursor-pointer">
            <input
              type="checkbox"
              checked={childConsent}
              onChange={(e) => setChildConsent(e.target.checked)}
              className="mt-0.5 accent-academy-emerald w-4 h-4 shrink-0"
            />
            <span>I grant explicit parental consent for this child profile.</span>
          </label>
          <div className="pt-3 border-t border-academy-border flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary" size="sm" disabled={saving}>
              {saving ? 'Linking…' : 'Save Child Profile'}
            </Button>
          </div>
        </form>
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
    </PortalShell>
  );
}
