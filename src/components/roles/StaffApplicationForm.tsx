import { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, Clock, Send, XCircle } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import {
  getMyRoleRequest,
  getStaffRoleLabel,
  submitOrResubmitRoleRequest,
} from '@/src/services/academyService';
import {
  REQUESTABLE_STAFF_ROLES,
  roleRequestInputSchema,
  type RequestableStaffRole,
  type RoleRequest,
  type UserAccount,
} from '@/src/types/academy';
import { Button, useToast } from '@/src/components/ui/AcademyUI';
import { Input, Select, StatusText, Textarea } from '@/src/components/ui/FormPrimitives';

interface StaffApplicationFormProps {
  account: UserAccount;
  compact?: boolean;
  onSubmitted?: (request: RoleRequest) => void;
}

export function StaffApplicationForm({
  account,
  compact = false,
  onSubmitted,
}: StaffApplicationFormProps) {
  const { lang } = useI18n();
  const { notify } = useToast();

  const [existing, setExisting] = useState<RoleRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingRejected, setEditingRejected] = useState(false);

  const [requesterName, setRequesterName] = useState(account.displayName || '');
  const [requestedRole, setRequestedRole] = useState<RequestableStaffRole>('teacher');
  const [qualification, setQualification] = useState('');
  const [experienceYears, setExperienceYears] = useState('3');
  const [languages, setLanguages] = useState(
    lang === 'ar' ? 'العربية، الإنجليزية' : 'Arabic, English'
  );
  const [bio, setBio] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    void (async () => {
      try {
        const req = await getMyRoleRequest(account.uid);
        if (!active) return;
        setExisting(req);
        if (req) {
          setRequesterName(req.requesterName || account.displayName || '');
          setRequestedRole(req.requestedRole);
          setQualification(req.qualification || '');
          setExperienceYears(
            typeof req.experienceYears === 'number' ? String(req.experienceYears) : ''
          );
          setLanguages(req.languages || '');
          setBio(req.bio || '');
        }
      } catch {
        // Leave form available if status lookup fails
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [account.uid, account.displayName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedExp = experienceYears.trim() ? Number(experienceYears) : undefined;
    const parsed = roleRequestInputSchema.safeParse({
      requesterName,
      requestedRole,
      qualification: qualification.trim() || undefined,
      experienceYears: parsedExp,
      languages: languages.trim() || undefined,
      bio: bio.trim() || undefined,
    });
    if (!parsed.success) {
      notify(
        parsed.error.issues[0]?.message ||
          (lang === 'ar' ? 'يرجى التحقق من بيانات الطلب.' : 'Please check your application fields.'),
        'error'
      );
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitOrResubmitRoleRequest({
        requesterUid: account.uid,
        requesterEmail: account.email,
        requesterName: parsed.data.requesterName,
        requestedRole: parsed.data.requestedRole,
        qualification: parsed.data.qualification,
        experienceYears: parsed.data.experienceYears,
        languages: parsed.data.languages,
        bio: parsed.data.bio,
        lang,
      });
      setExisting(saved);
      setEditingRejected(false);
      notify(
        lang === 'ar'
          ? 'تم إرسال طلب الانضمام بنجاح وسيراجعه مدير الأكاديمية.'
          : 'Application submitted for admin review.',
        'success'
      );
      onSubmitted?.(saved);
    } catch {
      notify(
        lang === 'ar'
          ? 'تعذر إرسال طلب الانضمام حالياً. يرجى المحاولة لاحقاً.'
          : 'Could not submit application right now.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-4 text-xs text-academy-subtle">
        {lang === 'ar' ? 'جارٍ التحقق من حالة الطلب...' : 'Checking application status...'}
      </div>
    );
  }

  if (existing && !(existing.status === 'rejected' && editingRejected)) {
    const isPending = existing.status === 'pending';
    const isApproved = existing.status === 'approved';
    return (
      <div className="rounded-[14px] border border-academy-border bg-academy-canvas p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isApproved ? (
              <CheckCircle2 className="w-5 h-5 text-academy-success shrink-0" />
            ) : isPending ? (
              <Clock className="w-5 h-5 text-academy-gold shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-academy-error shrink-0" />
            )}
            <span className="text-sm font-semibold text-academy-navy">
              {getStaffRoleLabel(existing.requestedRole, lang)}
            </span>
          </div>
          <StatusText
            tone={isApproved ? 'success' : isPending ? 'warning' : 'error'}
            label={
              isApproved
                ? lang === 'ar'
                  ? 'تمت الموافقة'
                  : 'Approved'
                : isPending
                ? lang === 'ar'
                  ? 'قيد المراجعة'
                  : 'Pending Review'
                : lang === 'ar'
                ? 'مرفوض'
                : 'Not Approved'
            }
          />
        </div>
        <p className="text-xs text-academy-muted leading-relaxed">
          {isApproved
            ? lang === 'ar'
              ? 'تمت ترقية حسابك بنجاح! يمكنك تسجيل الدخول مجدداً أو العودة إلى الرئيسية للوصول إلى بوابتك الجديدة.'
              : 'Your account has been upgraded! Refresh or visit Home to enter your new portal.'
            : isPending
            ? lang === 'ar'
              ? 'تم استلام طلبك وهو الآن قيد مراجعة مدير الأكاديمية. سنرسل لك إشعاراً وبريداً إلكترونياً فور اتخاذ القرار.'
              : 'Your request is waiting for admin review. You will be notified as soon as a decision is made.'
            : lang === 'ar'
            ? 'يمكنك تحديث مؤهلاتك وإعادة إرسال الطلب للمراجعة.'
            : 'You can update your details and resubmit your application.'}
        </p>
        {existing.adminNote && (
          <div className="text-xs bg-academy-surface border border-academy-border rounded-[10px] px-3.5 py-2.5 text-academy-navy">
            <span className="font-semibold">
              {lang === 'ar' ? 'ملاحظة الإدارة: ' : 'Admin note: '}
            </span>
            {existing.adminNote}
          </div>
        )}
        {existing.status === 'rejected' && (
          <Button size="sm" variant="outline" onClick={() => setEditingRejected(true)}>
            {lang === 'ar' ? 'تحديث الطلب وإعادة الإرسال' : 'Update & Resubmit'}
          </Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? 'space-y-4' : 'space-y-5'}>
      {!compact && (
        <div className="flex items-start gap-2.5 text-xs text-academy-muted bg-academy-canvas border border-academy-border rounded-[12px] p-3.5">
          <Briefcase className="w-4 h-4 text-academy-emerald shrink-0 mt-0.5" />
          <span>
            {lang === 'ar'
              ? 'يتم تفعيل صلاحيات المعلمين والكوادر الإدارية بعد مراجعة وموافقة مدير الأكاديمية لضمان جودة التعليم وأمان الطلاب.'
              : 'Teacher and staff roles are activated after admin review to ensure quality and student safety.'}
          </span>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label={lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
          type="text"
          value={requesterName}
          onChange={(e) => setRequesterName(e.target.value)}
          required
        />
        <Select
          label={lang === 'ar' ? 'الدور المطلوب' : 'Requested Role'}
          value={requestedRole}
          onChange={(e) => setRequestedRole(e.target.value as RequestableStaffRole)}
        >
          {REQUESTABLE_STAFF_ROLES.map((role) => (
            <option key={role} value={role}>
              {getStaffRoleLabel(role, lang)}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label={lang === 'ar' ? 'المؤهل أو التخصص' : 'Qualification / Degree'}
          type="text"
          value={qualification}
          onChange={(e) => setQualification(e.target.value)}
          placeholder={
            lang === 'ar' ? 'مثال: بكالوريوس لغة عربية' : 'e.g., B.A. in Arabic Language'
          }
        />
        <Input
          label={lang === 'ar' ? 'سنوات الخبرة' : 'Years of Experience'}
          type="number"
          min={0}
          max={60}
          value={experienceYears}
          onChange={(e) => setExperienceYears(e.target.value)}
        />
      </div>

      <Input
        label={lang === 'ar' ? 'اللغات التي تتقنها' : 'Languages Spoken'}
        type="text"
        value={languages}
        onChange={(e) => setLanguages(e.target.value)}
        placeholder={lang === 'ar' ? 'مثال: العربية، الإنجليزية' : 'e.g., Arabic, English'}
      />

      <Textarea
        label={lang === 'ar' ? 'نبذة مختصرة عن خبرتك' : 'Short Experience Summary'}
        rows={3}
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        placeholder={
          lang === 'ar'
            ? 'اذكر خبرتك في تعليم الأطفال أو البالغين أو مجالك الإداري...'
            : 'Briefly share your teaching or academy operations background...'
        }
      />

      <div className="flex items-center justify-end gap-2">
        {editingRejected && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditingRejected(false)}
          >
            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
        )}
        <Button type="submit" variant="secondary" disabled={submitting}>
          <Send className="w-4 h-4" />
          <span>
            {submitting
              ? lang === 'ar'
                ? 'جارٍ الإرسال...'
                : 'Submitting...'
              : existing?.status === 'rejected'
              ? lang === 'ar'
                ? 'إعادة إرسال الطلب'
                : 'Resubmit Application'
              : lang === 'ar'
              ? 'إرسال طلب الانضمام'
              : 'Submit Application'}
          </span>
        </Button>
      </div>
    </form>
  );
}
