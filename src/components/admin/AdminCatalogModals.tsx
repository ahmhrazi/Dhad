import { useEffect, useRef, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { ACADEMY_IMAGES } from '@/src/data/seedCatalog';
import { prepareTeacherAvatar } from '@/src/services/storageService';
import {
  CEFR_LEVELS,
  type CefrLevel,
  type Course,
  type Lesson,
  type Plan,
  type Program,
  type PublicTeacher,
  type Testimonial,
  type UserAccount,
} from '@/src/types/academy';
import { Button, Modal } from '@/src/components/ui/AcademyUI';
import { Input, Select, Textarea } from '@/src/components/ui/FormPrimitives';

/* -------------------- Shared Delete Confirm Modal -------------------- */

interface DeleteConfirmModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
}

export function DeleteConfirmModal({
  open,
  onClose,
  title,
  description,
  onConfirm,
}: DeleteConfirmModalProps) {
  const { lang } = useI18n();
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="space-y-5">
        <p className="text-sm text-academy-muted leading-relaxed">{description}</p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={busy}>
            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={handleConfirm}
            disabled={busy}
          >
            <Trash2 className="w-4 h-4" />
            <span>
              {busy
                ? lang === 'ar'
                  ? 'جارٍ الحذف...'
                  : 'Deleting...'
                : lang === 'ar'
                ? 'تأكيد الحذف'
                : 'Delete'}
            </span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/* -------------------- Program Modal (Create / Edit) -------------------- */

export interface ProgramFormValues {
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
}

interface ProgramFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: Program | null;
  onSubmit: (values: ProgramFormValues) => Promise<void>;
}

export function ProgramFormModal({ open, onClose, editing, onSubmit }: ProgramFormModalProps) {
  const { lang } = useI18n();
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descAr, setDescAr] = useState('');
  const [ageGroup, setAgeGroup] = useState<'kids' | 'adults' | 'all'>('adults');
  const [trackCode, setTrackCode] = useState('MSA_ADULTS');
  const [levels, setLevels] = useState<string[]>(['Pre-A1', 'A1', 'A2']);
  const [weeks, setWeeks] = useState('24');
  const [price, setPrice] = useState('240');
  const [status, setStatus] = useState<'published' | 'draft' | 'archived'>('published');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitleEn(editing.titleEn || '');
      setTitleAr(editing.titleAr || '');
      setDescEn(editing.descriptionEn || '');
      setDescAr(editing.descriptionAr || '');
      setAgeGroup(editing.targetAgeGroup);
      setTrackCode(editing.trackCode || 'MSA_ADULTS');
      setLevels(editing.levels && editing.levels.length > 0 ? editing.levels : ['Pre-A1', 'A1', 'A2']);
      setWeeks(String(editing.estimatedWeeks ?? 24));
      setPrice(String(editing.priceUsd ?? 240));
      setStatus(editing.status);
    } else {
      setTitleEn('');
      setTitleAr('');
      setDescEn('Structured Modern Standard Arabic curriculum track.');
      setDescAr('برنامج منظم في اللغة العربية الفصحى الحديثة.');
      setAgeGroup('adults');
      setTrackCode('MSA_ADULTS');
      setLevels(['Pre-A1', 'A1', 'A2']);
      setWeeks('24');
      setPrice('240');
      setStatus('published');
    }
  }, [open, editing]);

  const toggleLevel = (lvl: string) => {
    setLevels((prev) => (prev.includes(lvl) ? prev.filter((x) => x !== lvl) : [...prev, lvl]));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit({
        titleEn,
        titleAr,
        descriptionEn: descEn,
        descriptionAr: descAr,
        targetAgeGroup: ageGroup,
        trackCode: trackCode.trim() || `MSA_${ageGroup.toUpperCase()}`,
        levels: levels.length > 0 ? levels : ['A1'],
        estimatedWeeks: Math.max(1, Number(weeks) || 24),
        priceUsd: Math.max(0, Number(price) || 0),
        status,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        editing
          ? lang === 'ar'
            ? 'تعديل البرنامج الأكاديمي'
            : 'Edit Academic Program'
          : lang === 'ar'
          ? 'إنشاء برنامج أكاديمي'
          : 'Create Academic Program'
      }
      subtitle={
        lang === 'ar'
          ? 'يُحفظ مباشرة في قاعدة البيانات ويظهر فوراً للزوار عند النشر.'
          : 'Saved directly to Firestore and reflected live on the public catalog when published.'
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            id="prog-title-en"
            label={lang === 'ar' ? 'العنوان بالإنجليزية' : 'Title (English)'}
            placeholder="e.g., MSA Foundations for Adults"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            required
          />
          <Input
            id="prog-title-ar"
            label={lang === 'ar' ? 'العنوان بالعربية' : 'Title (Arabic)'}
            placeholder="مثال: أساسيات العربية الفصحى للبالغين"
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Textarea
            id="prog-desc-en"
            label={lang === 'ar' ? 'الوصف بالإنجليزية' : 'Description (English)'}
            value={descEn}
            onChange={(e) => setDescEn(e.target.value)}
            rows={2}
          />
          <Textarea
            id="prog-desc-ar"
            label={lang === 'ar' ? 'الوصف بالعربية' : 'Description (Arabic)'}
            value={descAr}
            onChange={(e) => setDescAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
            rows={2}
          />
        </div>

        <div className="grid sm:grid-cols-4 gap-3">
          <Select
            id="prog-group"
            label={lang === 'ar' ? 'الفئة' : 'Age Group'}
            value={ageGroup}
            onChange={(e) => {
              const next = e.target.value as 'kids' | 'adults' | 'all';
              setAgeGroup(next);
              if (!editing) setTrackCode(`MSA_${next.toUpperCase()}`);
            }}
          >
            <option value="adults">{lang === 'ar' ? 'البالغون' : 'Adults'}</option>
            <option value="kids">{lang === 'ar' ? 'الأطفال' : 'Kids'}</option>
            <option value="all">{lang === 'ar' ? 'الجميع' : 'All Ages'}</option>
          </Select>
          <Input
            id="prog-track"
            label={lang === 'ar' ? 'رمز المسار' : 'Track Code'}
            value={trackCode}
            onChange={(e) => setTrackCode(e.target.value.toUpperCase())}
            className="font-mono"
            required
          />
          <Input
            id="prog-weeks"
            type="number"
            min={1}
            max={520}
            label={lang === 'ar' ? 'الأسابيع' : 'Weeks'}
            value={weeks}
            onChange={(e) => setWeeks(e.target.value)}
            className="font-mono tabular-nums"
          />
          <Input
            id="prog-price"
            type="number"
            min={0}
            label={lang === 'ar' ? 'السعر (USD)' : 'Price (USD)'}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="font-mono tabular-nums"
          />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-academy-navy">
            {lang === 'ar' ? 'المستويات المشمولة (CEFR)' : 'Included CEFR Levels'}
          </div>
          <div className="flex flex-wrap gap-2">
            {CEFR_LEVELS.map((lvl) => {
              const active = levels.includes(lvl);
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => toggleLevel(lvl)}
                  className={`px-3 py-1.5 rounded-[8px] text-xs font-mono border transition-colors cursor-pointer ${
                    active
                      ? 'bg-academy-navy text-white border-academy-navy'
                      : 'bg-academy-canvas text-academy-muted border-academy-border hover:border-academy-navy/40'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>

        <Select
          id="prog-status"
          label={lang === 'ar' ? 'حالة النشر' : 'Status'}
          value={status}
          onChange={(e) => setStatus(e.target.value as 'published' | 'draft' | 'archived')}
        >
          <option value="published">{lang === 'ar' ? 'منشور (ظاهر للجميع)' : 'Published (Live)'}</option>
          <option value="draft">{lang === 'ar' ? 'مسودة' : 'Draft'}</option>
          <option value="archived">{lang === 'ar' ? 'مؤرشف' : 'Archived'}</option>
        </Select>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={busy}>
            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button type="submit" variant="secondary" size="sm" disabled={busy}>
            {busy
              ? lang === 'ar'
                ? 'جارٍ الحفظ...'
                : 'Saving...'
              : editing
              ? lang === 'ar'
                ? 'حفظ التعديلات'
                : 'Save Changes'
              : lang === 'ar'
              ? 'إنشاء البرنامج'
              : 'Create Program'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------- Course Modal (Create / Edit) -------------------- */

export interface CourseFormValues {
  programId: string;
  levelCode: CefrLevel;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  curriculumVersion: number;
  estimatedHours: number;
  status: 'published' | 'draft' | 'archived';
}

interface CourseFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: Course | null;
  programs: Program[];
  onSubmit: (values: CourseFormValues) => Promise<void>;
}

export function CourseFormModal({
  open,
  onClose,
  editing,
  programs,
  onSubmit,
}: CourseFormModalProps) {
  const { lang } = useI18n();
  const [programId, setProgramId] = useState('');
  const [levelCode, setLevelCode] = useState<CefrLevel>('A1');
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [summaryAr, setSummaryAr] = useState('');
  const [version, setVersion] = useState('1');
  const [hours, setHours] = useState('16');
  const [status, setStatus] = useState<'published' | 'draft' | 'archived'>('published');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setProgramId(editing.programId);
      setLevelCode(editing.levelCode);
      setTitleEn(editing.titleEn);
      setTitleAr(editing.titleAr);
      setSummaryEn(editing.summaryEn || '');
      setSummaryAr(editing.summaryAr || '');
      setVersion(String(editing.curriculumVersion || 1));
      setHours(String(editing.estimatedHours ?? 16));
      setStatus(editing.status);
    } else {
      setProgramId(programs[0]?.id || '');
      setLevelCode('A1');
      setTitleEn('');
      setTitleAr('');
      setSummaryEn('');
      setSummaryAr('');
      setVersion('1');
      setHours('16');
      setStatus('published');
    }
  }, [open, editing, programs]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!programId) return;
    setBusy(true);
    try {
      await onSubmit({
        programId,
        levelCode,
        titleEn,
        titleAr,
        summaryEn,
        summaryAr,
        curriculumVersion: Math.max(1, Number(version) || 1),
        estimatedHours: Math.max(0, Number(hours) || 0),
        status,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        editing
          ? lang === 'ar'
            ? 'تعديل المقرر الدراسي'
            : 'Edit Course'
          : lang === 'ar'
          ? 'إضافة مقرر دراسي جديد'
          : 'Add New Course'
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Select
            id="crs-program"
            label={lang === 'ar' ? 'البرنامج التابع له' : 'Parent Program'}
            value={programId}
            onChange={(e) => setProgramId(e.target.value)}
            required
          >
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {lang === 'ar' ? p.titleAr : p.titleEn}
              </option>
            ))}
          </Select>
          <Select
            id="crs-level"
            label={lang === 'ar' ? 'المستوى (CEFR)' : 'CEFR Level'}
            value={levelCode}
            onChange={(e) => setLevelCode(e.target.value as CefrLevel)}
          >
            {CEFR_LEVELS.map((l) => (
              <option key={l} value={l}>
                CEFR {l}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            id="crs-title-en"
            label={lang === 'ar' ? 'اسم المقرر بالإنجليزية' : 'Title (English)'}
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            required
          />
          <Input
            id="crs-title-ar"
            label={lang === 'ar' ? 'اسم المقرر بالعربية' : 'Title (Arabic)'}
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Textarea
            id="crs-sum-en"
            label={lang === 'ar' ? 'ملخص بالإنجليزية' : 'Summary (English)'}
            value={summaryEn}
            onChange={(e) => setSummaryEn(e.target.value)}
            rows={2}
          />
          <Textarea
            id="crs-sum-ar"
            label={lang === 'ar' ? 'ملخص بالعربية' : 'Summary (Arabic)'}
            value={summaryAr}
            onChange={(e) => setSummaryAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
            rows={2}
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Input
            id="crs-version"
            type="number"
            min={1}
            label={lang === 'ar' ? 'إصدار المنهج' : 'Version'}
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            className="font-mono tabular-nums"
          />
          <Input
            id="crs-hours"
            type="number"
            min={0}
            label={lang === 'ar' ? 'الساعات المقدرة' : 'Estimated Hours'}
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="font-mono tabular-nums"
          />
          <Select
            id="crs-status"
            label={lang === 'ar' ? 'الحالة' : 'Status'}
            value={status}
            onChange={(e) => setStatus(e.target.value as 'published' | 'draft' | 'archived')}
          >
            <option value="published">{lang === 'ar' ? 'منشور' : 'Published'}</option>
            <option value="draft">{lang === 'ar' ? 'مسودة' : 'Draft'}</option>
            <option value="archived">{lang === 'ar' ? 'مؤرشف' : 'Archived'}</option>
          </Select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={busy}>
            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button type="submit" variant="secondary" size="sm" disabled={busy || programs.length === 0}>
            {busy
              ? lang === 'ar'
                ? 'جارٍ الحفظ...'
                : 'Saving...'
              : editing
              ? lang === 'ar'
                ? 'حفظ التعديلات'
                : 'Save Course'
              : lang === 'ar'
              ? 'إضافة المقرر'
              : 'Create Course'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------- Lesson Modal (Create / Edit) -------------------- */

export interface LessonFormValues {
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
}

interface LessonFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: Lesson | null;
  courses: Course[];
  onSubmit: (values: LessonFormValues) => Promise<void>;
}

export function LessonFormModal({
  open,
  onClose,
  editing,
  courses,
  onSubmit,
}: LessonFormModalProps) {
  const { lang } = useI18n();
  const [courseId, setCourseId] = useState('');
  const [moduleEn, setModuleEn] = useState('');
  const [moduleAr, setModuleAr] = useState('');
  const [sequence, setSequence] = useState('1');
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [levelCode, setLevelCode] = useState<CefrLevel>('A1');
  const [version, setVersion] = useState('1');
  const [minutes, setMinutes] = useState('15');
  const [arabicPassage, setArabicPassage] = useState('');
  const [translit, setTranslit] = useState('');
  const [explanation, setExplanation] = useState('');
  const [isFreePreview, setIsFreePreview] = useState(false);
  const [status, setStatus] = useState<'published' | 'draft' | 'archived'>('published');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setCourseId(editing.courseId);
      setModuleEn(editing.moduleTitleEn || '');
      setModuleAr(editing.moduleTitleAr || '');
      setSequence(String(editing.sequence || 1));
      setTitleEn(editing.titleEn);
      setTitleAr(editing.titleAr);
      setLevelCode(editing.levelCode);
      setVersion(String(editing.curriculumVersion || 1));
      setMinutes(String(editing.estimatedMinutes ?? 15));
      setArabicPassage(editing.arabicPassage || '');
      setTranslit(editing.transliteration || '');
      setExplanation(editing.englishExplanation || '');
      setIsFreePreview(Boolean(editing.isFreePreview));
      setStatus(editing.status);
    } else {
      const first = courses[0];
      setCourseId(first?.id || '');
      setModuleEn('Unit 1');
      setModuleAr('الوحدة الأولى');
      setSequence('1');
      setTitleEn('');
      setTitleAr('');
      setLevelCode(first?.levelCode || 'A1');
      setVersion(String(first?.curriculumVersion || 1));
      setMinutes('15');
      setArabicPassage('');
      setTranslit('');
      setExplanation('');
      setIsFreePreview(false);
      setStatus('published');
    }
  }, [open, editing, courses]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) return;
    setBusy(true);
    try {
      await onSubmit({
        courseId,
        moduleTitleEn: moduleEn,
        moduleTitleAr: moduleAr,
        sequence: Math.max(1, Number(sequence) || 1),
        titleEn,
        titleAr,
        levelCode,
        curriculumVersion: Math.max(1, Number(version) || 1),
        estimatedMinutes: Math.max(1, Math.min(300, Number(minutes) || 15)),
        arabicPassage,
        transliteration: translit,
        englishExplanation: explanation,
        isFreePreview,
        status,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        editing
          ? lang === 'ar'
            ? 'تعديل الدرس'
            : 'Edit Lesson'
          : lang === 'ar'
          ? 'إضافة درس جديد'
          : 'Add New Lesson'
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Select
            id="les-course"
            label={lang === 'ar' ? 'المقرر التابع له' : 'Parent Course'}
            value={courseId}
            onChange={(e) => {
              const cid = e.target.value;
              setCourseId(cid);
              const found = courses.find((c) => c.id === cid);
              if (found && !editing) {
                setLevelCode(found.levelCode);
                setVersion(String(found.curriculumVersion));
              }
            }}
            required
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'ar' ? c.titleAr : c.titleEn} ({c.levelCode})
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="les-seq"
              type="number"
              min={1}
              max={500}
              label={lang === 'ar' ? 'الترتيب' : 'Sequence'}
              value={sequence}
              onChange={(e) => setSequence(e.target.value)}
              className="font-mono tabular-nums"
            />
            <Input
              id="les-min"
              type="number"
              min={1}
              max={300}
              label={lang === 'ar' ? 'المدة (د)' : 'Minutes'}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className="font-mono tabular-nums"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            id="les-title-en"
            label={lang === 'ar' ? 'عنوان الدرس بالإنجليزية' : 'Title (English)'}
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            required
          />
          <Input
            id="les-title-ar"
            label={lang === 'ar' ? 'عنوان الدرس بالعربية' : 'Title (Arabic)'}
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            id="les-mod-en"
            label={lang === 'ar' ? 'اسم الوحدة (إنجليزي)' : 'Module Title (English)'}
            value={moduleEn}
            onChange={(e) => setModuleEn(e.target.value)}
          />
          <Input
            id="les-mod-ar"
            label={lang === 'ar' ? 'اسم الوحدة (عربي)' : 'Module Title (Arabic)'}
            value={moduleAr}
            onChange={(e) => setModuleAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
          />
        </div>

        <Textarea
          id="les-arabic"
          label={lang === 'ar' ? 'النص العربي المشكول' : 'Arabic Vowelized Passage'}
          value={arabicPassage}
          onChange={(e) => setArabicPassage(e.target.value)}
          dir="rtl"
          className="font-arabic-content text-lg"
          rows={2}
        />

        <div className="grid sm:grid-cols-2 gap-4">
          <Textarea
            id="les-translit"
            label={lang === 'ar' ? 'النقحرة الصوتية' : 'Transliteration'}
            value={translit}
            onChange={(e) => setTranslit(e.target.value)}
            rows={2}
          />
          <Textarea
            id="les-explain"
            label={lang === 'ar' ? 'الشرح بالإنجليزية' : 'English Explanation'}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            rows={2}
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4 items-end">
          <Select
            id="les-level"
            label={lang === 'ar' ? 'المستوى' : 'Level'}
            value={levelCode}
            onChange={(e) => setLevelCode(e.target.value as CefrLevel)}
          >
            {CEFR_LEVELS.map((l) => (
              <option key={l} value={l}>
                CEFR {l}
              </option>
            ))}
          </Select>
          <Select
            id="les-status"
            label={lang === 'ar' ? 'الحالة' : 'Status'}
            value={status}
            onChange={(e) => setStatus(e.target.value as 'published' | 'draft' | 'archived')}
          >
            <option value="published">{lang === 'ar' ? 'منشور' : 'Published'}</option>
            <option value="draft">{lang === 'ar' ? 'مسودة' : 'Draft'}</option>
            <option value="archived">{lang === 'ar' ? 'مؤرشف' : 'Archived'}</option>
          </Select>
          <label className="flex items-center gap-2.5 h-[42px] px-3 rounded-[10px] border border-academy-border bg-academy-canvas cursor-pointer text-xs font-medium text-academy-navy">
            <input
              type="checkbox"
              checked={isFreePreview}
              onChange={(e) => setIsFreePreview(e.target.checked)}
              className="rounded accent-academy-emerald w-4 h-4"
            />
            <span>{lang === 'ar' ? 'معاينة مجانية للزوار' : 'Free Public Preview'}</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={busy}>
            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button type="submit" variant="secondary" size="sm" disabled={busy || courses.length === 0}>
            {busy
              ? lang === 'ar'
                ? 'جارٍ الحفظ...'
                : 'Saving...'
              : editing
              ? lang === 'ar'
                ? 'حفظ التعديلات'
                : 'Save Lesson'
              : lang === 'ar'
              ? 'إضافة الدرس'
              : 'Create Lesson'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------- Teacher Modal (Create / Edit) -------------------- */

export interface TeacherFormValues {
  displayName: string;
  titleEn: string;
  titleAr: string;
  bioEn: string;
  bioAr: string;
  qualification: string;
  experienceYears: number;
  languages: string[];
  ageGroups: string[];
  levels: string[];
  avatarUrl: string;
  linkedTeacherUid: string;
  status: 'active' | 'inactive';
}

const PORTRAIT_PRESETS = [
  { labelEn: 'Lead Educator Portrait', labelAr: 'صورة معلم رئيسي', url: ACADEMY_IMAGES.leadTeacher },
  { labelEn: 'Kids Specialist Portrait', labelAr: 'صورة معلمة أطفال', url: ACADEMY_IMAGES.kidsTeacher },
  { labelEn: 'Academic Portrait', labelAr: 'صورة أكاديمية', url: ACADEMY_IMAGES.academicTeacher },
];

interface TeacherFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: PublicTeacher | null;
  teacherAccounts?: UserAccount[];
  onSubmit: (values: TeacherFormValues) => Promise<void>;
}

export function TeacherFormModal({
  open,
  onClose,
  editing,
  teacherAccounts = [],
  onSubmit,
}: TeacherFormModalProps) {
  const { lang } = useI18n();
  const [displayName, setDisplayName] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [bioEn, setBioEn] = useState('');
  const [bioAr, setBioAr] = useState('');
  const [qualification, setQualification] = useState('');
  const [expYears, setExpYears] = useState('5');
  const [languagesText, setLanguagesText] = useState('Arabic, English');
  const [ageGroups, setAgeGroups] = useState<string[]>(['adults']);
  const [levels, setLevels] = useState<string[]>(['Pre-A1', 'A1', 'A2']);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [linkedTeacherUid, setLinkedTeacherUid] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [busy, setBusy] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarProgress, setAvatarProgress] = useState(0);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingAvatar(true);
    setAvatarProgress(0);
    setAvatarError(null);
    try {
      const uploaded = await prepareTeacherAvatar(file, lang, (pct) => setAvatarProgress(pct));
      if (uploaded.url) setAvatarUrl(uploaded.url);
    } catch (err) {
      setAvatarError(
        err instanceof Error
          ? err.message
          : lang === 'ar'
          ? 'تعذر رفع الصورة.'
          : 'Could not upload image.'
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setDisplayName(editing.displayName);
      setTitleEn(editing.titleEn);
      setTitleAr(editing.titleAr);
      setBioEn(editing.bioEn || '');
      setBioAr(editing.bioAr || '');
      setQualification(editing.qualification || '');
      setExpYears(String(editing.experienceYears ?? 5));
      setLanguagesText((editing.languages || ['Arabic', 'English']).join(', '));
      setAgeGroups(editing.ageGroups || ['adults']);
      setLevels(editing.levels || ['A1', 'A2']);
      setAvatarUrl(editing.avatarUrl || '');
      setLinkedTeacherUid(editing.linkedTeacherUid || '');
      setStatus(editing.status);
    } else {
      setDisplayName('');
      setTitleEn('MSA Arabic Specialist');
      setTitleAr('أستاذ العربية الفصحى الحديثة');
      setBioEn('');
      setBioAr('');
      setQualification('M.A. Applied Arabic Linguistics');
      setExpYears('6');
      setLanguagesText('Arabic, English');
      setAgeGroups(['adults']);
      setLevels(['A1', 'A2', 'B1']);
      setAvatarUrl(ACADEMY_IMAGES.leadTeacher);
      setLinkedTeacherUid('');
      setStatus('active');
    }
  }, [open, editing]);

  const toggleGroup = (g: string) => {
    setAgeGroups((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };
  const toggleLevel = (lvl: string) => {
    setLevels((prev) => (prev.includes(lvl) ? prev.filter((x) => x !== lvl) : [...prev, lvl]));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const langs = languagesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await onSubmit({
        displayName,
        titleEn,
        titleAr,
        bioEn,
        bioAr,
        qualification,
        experienceYears: Math.max(0, Math.min(80, Number(expYears) || 0)),
        languages: langs.length > 0 ? langs : ['Arabic', 'English'],
        ageGroups: ageGroups.length > 0 ? ageGroups : ['adults'],
        levels: levels.length > 0 ? levels : ['A1'],
        avatarUrl,
        linkedTeacherUid: linkedTeacherUid.trim(),
        status,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        editing
          ? lang === 'ar'
            ? 'تعديل بيانات المعلم'
            : 'Edit Educator Profile'
          : lang === 'ar'
          ? 'إضافة معلم جديد'
          : 'Add New Educator'
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            id="tch-name"
            label={lang === 'ar' ? 'الاسم الكامل' : 'Display Name'}
            placeholder="e.g., Ustadha Salma Ahmad"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
          <Input
            id="tch-qual"
            label={lang === 'ar' ? 'المؤهل العلمي' : 'Qualification'}
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            id="tch-title-en"
            label={lang === 'ar' ? 'المسمى بالإنجليزية' : 'Title (English)'}
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            required
          />
          <Input
            id="tch-title-ar"
            label={lang === 'ar' ? 'المسمى بالعربية' : 'Title (Arabic)'}
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Textarea
            id="tch-bio-en"
            label={lang === 'ar' ? 'نبذة بالإنجليزية' : 'Bio (English)'}
            value={bioEn}
            onChange={(e) => setBioEn(e.target.value)}
            rows={2}
          />
          <Textarea
            id="tch-bio-ar"
            label={lang === 'ar' ? 'نبذة بالعربية' : 'Bio (Arabic)'}
            value={bioAr}
            onChange={(e) => setBioAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
            rows={2}
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Input
            id="tch-exp"
            type="number"
            min={0}
            max={80}
            label={lang === 'ar' ? 'سنوات الخبرة' : 'Experience (yrs)'}
            value={expYears}
            onChange={(e) => setExpYears(e.target.value)}
            className="font-mono tabular-nums"
          />
          <Input
            id="tch-langs"
            label={lang === 'ar' ? 'اللغات (مفصولة بفاصلة)' : 'Languages (comma)'}
            value={languagesText}
            onChange={(e) => setLanguagesText(e.target.value)}
          />
          <Select
            id="tch-status"
            label={lang === 'ar' ? 'الحالة' : 'Status'}
            value={status}
            onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
          >
            <option value="active">{lang === 'ar' ? 'نشط (ظاهر بالموقع)' : 'Active (Visible)'}</option>
            <option value="inactive">{lang === 'ar' ? 'غير نشط' : 'Inactive (Hidden)'}</option>
          </Select>
        </div>

        <Select
          id="tch-linked-uid"
          label={
            lang === 'ar'
              ? 'حساب المعلم المرتبط (لتصل إليه الحجوزات والواجبات)'
              : 'Linked Teacher Account (routes live bookings & portal)'
          }
          value={linkedTeacherUid}
          onChange={(e) => setLinkedTeacherUid(e.target.value)}
        >
          <option value="">
            {lang === 'ar' ? 'بدون ربط (بطاقة عرض فقط)' : 'Unlinked (display profile only)'}
          </option>
          {teacherAccounts.map((acc) => (
            <option key={acc.uid} value={acc.uid}>
              {acc.displayName} — {acc.email}
            </option>
          ))}
          {linkedTeacherUid && !teacherAccounts.some((acc) => acc.uid === linkedTeacherUid) && (
            <option value={linkedTeacherUid}>{linkedTeacherUid}</option>
          )}
        </Select>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-medium text-academy-navy">
              {lang === 'ar' ? 'الفئات العمرية' : 'Age Groups'}
            </div>
            <div className="flex flex-wrap gap-2">
              {['kids', 'adults'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGroup(g)}
                  className={`px-3 py-1.5 rounded-[8px] text-xs border transition-colors cursor-pointer ${
                    ageGroups.includes(g)
                      ? 'bg-academy-emerald text-white border-academy-emerald'
                      : 'bg-academy-canvas text-academy-muted border-academy-border'
                  }`}
                >
                  {g === 'kids' ? (lang === 'ar' ? 'الأطفال' : 'Kids') : lang === 'ar' ? 'البالغون' : 'Adults'}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-xs font-medium text-academy-navy">
              {lang === 'ar' ? 'المستويات' : 'Levels'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CEFR_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => toggleLevel(lvl)}
                  className={`px-2.5 py-1 rounded-[8px] text-xs font-mono border transition-colors cursor-pointer ${
                    levels.includes(lvl)
                      ? 'bg-academy-navy text-white border-academy-navy'
                      : 'bg-academy-canvas text-academy-muted border-academy-border'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-medium text-academy-navy">
              {lang === 'ar'
                ? 'صورة المعلم (رفع صورة أو اختيار جاهز)'
                : 'Portrait (Upload, Preset, or URL)'}
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => void handleAvatarFileChange(e)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploadingAvatar}
                onClick={() => avatarInputRef.current?.click()}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {uploadingAvatar
                    ? `${avatarProgress}%`
                    : lang === 'ar'
                    ? 'رفع من الجهاز'
                    : 'Upload Photo'}
                </span>
              </Button>
            </div>
          </div>
          {uploadingAvatar && (
            <div className="w-full h-1.5 rounded-full bg-academy-border overflow-hidden">
              <div
                className="h-full bg-academy-emerald transition-all duration-150"
                style={{ width: `${avatarProgress}%` }}
              />
            </div>
          )}
          {avatarError && (
            <p className="text-xs text-academy-error">{avatarError}</p>
          )}
          <div className="flex flex-wrap items-center gap-2.5">
            {avatarUrl && !PORTRAIT_PRESETS.some((p) => p.url === avatarUrl) && (
              <div className="flex items-center gap-2 p-1.5 pe-3 rounded-[10px] border border-academy-emerald bg-academy-emerald/10 text-xs text-academy-navy font-medium">
                <img
                  src={avatarUrl}
                  alt=""
                  className="w-7 h-7 rounded-[6px] object-cover object-top"
                  referrerPolicy="no-referrer"
                />
                <span>{lang === 'ar' ? 'الصورة المختارة' : 'Selected'}</span>
              </div>
            )}
            {PORTRAIT_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => setAvatarUrl(preset.url)}
                className={`flex items-center gap-2 p-1.5 pe-3 rounded-[10px] border text-xs transition-colors cursor-pointer ${
                  avatarUrl === preset.url
                    ? 'border-academy-emerald bg-academy-emerald/10 text-academy-navy font-medium'
                    : 'border-academy-border bg-academy-canvas text-academy-muted'
                }`}
              >
                <img
                  src={preset.url}
                  alt=""
                  className="w-7 h-7 rounded-[6px] object-cover object-top"
                  referrerPolicy="no-referrer"
                />
                <span>{lang === 'ar' ? preset.labelAr : preset.labelEn}</span>
              </button>
            ))}
          </div>
          <Input
            id="tch-avatar"
            placeholder="https://... or /src/assets/images/..."
            value={avatarUrl.startsWith('data:') ? '' : avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            className="text-xs font-mono"
          />
          {avatarUrl.startsWith('data:') && (
            <div className="flex items-center justify-between text-[11px] text-academy-emerald">
              <span>
                {lang === 'ar'
                  ? 'تم ضغط الصورة وتجهيزها للحفظ المباشر مجاناً.'
                  : 'Image compressed and ready to save directly for free.'}
              </span>
              <button
                type="button"
                onClick={() => setAvatarUrl('')}
                className="text-academy-subtle hover:text-academy-error underline cursor-pointer"
              >
                {lang === 'ar' ? 'إزالة' : 'Remove'}
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={busy}>
            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button type="submit" variant="secondary" size="sm" disabled={busy}>
            {busy
              ? lang === 'ar'
                ? 'جارٍ الحفظ...'
                : 'Saving...'
              : editing
              ? lang === 'ar'
                ? 'حفظ البيانات'
                : 'Save Educator'
              : lang === 'ar'
              ? 'إضافة المعلم'
              : 'Add Educator'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------- Plan Modal (Create / Edit) -------------------- */

export interface PlanFormValues {
  code: string;
  nameEn: string;
  nameAr: string;
  billingType: 'monthly' | 'annual' | 'one_time';
  priceUsd: number;
  currency: string;
  liveCreditsMonthly: number;
  includesTeacherReview: boolean;
  targetAudienceEn: string;
  targetAudienceAr: string;
  status: 'active' | 'archived';
}

interface PlanFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: Plan | null;
  onSubmit: (values: PlanFormValues) => Promise<void>;
}

export function PlanFormModal({ open, onClose, editing, onSubmit }: PlanFormModalProps) {
  const { lang } = useI18n();
  const [code, setCode] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [billingType, setBillingType] = useState<'monthly' | 'annual' | 'one_time'>('monthly');
  const [priceUsd, setPriceUsd] = useState('49');
  const [liveCredits, setLiveCredits] = useState('4');
  const [teacherReview, setTeacherReview] = useState(true);
  const [audEn, setAudEn] = useState('');
  const [audAr, setAudAr] = useState('');
  const [status, setStatus] = useState<'active' | 'archived'>('active');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setCode(editing.code);
      setNameEn(editing.nameEn);
      setNameAr(editing.nameAr);
      setBillingType(editing.billingType);
      setPriceUsd(String(editing.priceUsd));
      setLiveCredits(String(editing.liveCreditsMonthly ?? 0));
      setTeacherReview(Boolean(editing.includesTeacherReview));
      setAudEn(editing.targetAudienceEn || '');
      setAudAr(editing.targetAudienceAr || '');
      setStatus(editing.status);
    } else {
      setCode('GUIDED_PLAN');
      setNameEn('');
      setNameAr('');
      setBillingType('monthly');
      setPriceUsd('59');
      setLiveCredits('4');
      setTeacherReview(true);
      setAudEn('Kids & Adults');
      setAudAr('الأطفال والبالغون');
      setStatus('active');
    }
  }, [open, editing]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit({
        code: code.trim().toUpperCase(),
        nameEn,
        nameAr,
        billingType,
        priceUsd: Math.max(0, Number(priceUsd) || 0),
        currency: 'USD',
        liveCreditsMonthly: Math.max(0, Math.min(100, Number(liveCredits) || 0)),
        includesTeacherReview: teacherReview,
        targetAudienceEn: audEn,
        targetAudienceAr: audAr,
        status,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        editing
          ? lang === 'ar'
            ? 'تعديل الباقة'
            : 'Edit Plan'
          : lang === 'ar'
          ? 'إضافة باقة اشتراك'
          : 'Add Pricing Plan'
      }
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            id="pln-code"
            label={lang === 'ar' ? 'رمز الباقة' : 'Plan Code'}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="font-mono"
            required
          />
          <Select
            id="pln-billing"
            label={lang === 'ar' ? 'نوع الفوترة' : 'Billing Cycle'}
            value={billingType}
            onChange={(e) => setBillingType(e.target.value as 'monthly' | 'annual' | 'one_time')}
          >
            <option value="monthly">{lang === 'ar' ? 'شهري' : 'Monthly'}</option>
            <option value="annual">{lang === 'ar' ? 'سنوي' : 'Annual'}</option>
            <option value="one_time">{lang === 'ar' ? 'دفعة واحدة' : 'One-Time'}</option>
          </Select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            id="pln-name-en"
            label={lang === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)'}
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            required
          />
          <Input
            id="pln-name-ar"
            label={lang === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)'}
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
            required
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Input
            id="pln-price"
            type="number"
            min={0}
            label={lang === 'ar' ? 'السعر (USD)' : 'Price (USD)'}
            value={priceUsd}
            onChange={(e) => setPriceUsd(e.target.value)}
            className="font-mono tabular-nums"
          />
          <Input
            id="pln-credits"
            type="number"
            min={0}
            max={100}
            label={lang === 'ar' ? 'حصص مباشرة/شهر' : 'Live Credits/mo'}
            value={liveCredits}
            onChange={(e) => setLiveCredits(e.target.value)}
            className="font-mono tabular-nums"
          />
          <Select
            id="pln-status"
            label={lang === 'ar' ? 'الحالة' : 'Status'}
            value={status}
            onChange={(e) => setStatus(e.target.value as 'active' | 'archived')}
          >
            <option value="active">{lang === 'ar' ? 'نشطة' : 'Active'}</option>
            <option value="archived">{lang === 'ar' ? 'مؤرشفة' : 'Archived'}</option>
          </Select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            id="pln-aud-en"
            label={lang === 'ar' ? 'الفئة المستهدفة (إنجليزي)' : 'Audience (English)'}
            value={audEn}
            onChange={(e) => setAudEn(e.target.value)}
          />
          <Input
            id="pln-aud-ar"
            label={lang === 'ar' ? 'الفئة المستهدفة (عربي)' : 'Audience (Arabic)'}
            value={audAr}
            onChange={(e) => setAudAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs font-medium text-academy-navy cursor-pointer">
          <input
            type="checkbox"
            checked={teacherReview}
            onChange={(e) => setTeacherReview(e.target.checked)}
            className="rounded accent-academy-emerald w-4 h-4"
          />
          <span>
            {lang === 'ar' ? 'تشمل تصحيح ومتابعة المعلم للواجبات' : 'Includes teacher assignment review'}
          </span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={busy}>
            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button type="submit" variant="secondary" size="sm" disabled={busy}>
            {busy
              ? lang === 'ar'
                ? 'جارٍ الحفظ...'
                : 'Saving...'
              : editing
              ? lang === 'ar'
                ? 'حفظ الباقة'
                : 'Save Plan'
              : lang === 'ar'
              ? 'إضافة الباقة'
              : 'Create Plan'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------- Testimonial Modal (Create / Edit) -------------------- */

export interface TestimonialFormValues {
  authorName: string;
  roleEn: string;
  roleAr: string;
  quoteEn: string;
  quoteAr: string;
  location?: string;
  rating: number;
  featured: boolean;
  status: 'published' | 'draft';
}

interface TestimonialFormModalProps {
  open: boolean;
  onClose: () => void;
  editing: Testimonial | null;
  onSubmit: (values: TestimonialFormValues) => Promise<void>;
}

export function TestimonialFormModal({
  open,
  onClose,
  editing,
  onSubmit,
}: TestimonialFormModalProps) {
  const { lang } = useI18n();
  const [authorName, setAuthorName] = useState('');
  const [roleEn, setRoleEn] = useState('');
  const [roleAr, setRoleAr] = useState('');
  const [quoteEn, setQuoteEn] = useState('');
  const [quoteAr, setQuoteAr] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState('5');
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<'published' | 'draft'>('published');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setAuthorName(editing.authorName);
      setRoleEn(editing.roleEn);
      setRoleAr(editing.roleAr);
      setQuoteEn(editing.quoteEn);
      setQuoteAr(editing.quoteAr);
      setLocation(editing.location || '');
      setRating(String(editing.rating ?? 5));
      setFeatured(Boolean(editing.featured));
      setStatus(editing.status);
    } else {
      setAuthorName('');
      setRoleEn('');
      setRoleAr('');
      setQuoteEn('');
      setQuoteAr('');
      setLocation('');
      setRating('5');
      setFeatured(false);
      setStatus('published');
    }
  }, [open, editing]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit({
        authorName: authorName.trim(),
        roleEn: roleEn.trim(),
        roleAr: roleAr.trim(),
        quoteEn: quoteEn.trim(),
        quoteAr: quoteAr.trim(),
        location: location.trim() || undefined,
        rating: Math.max(1, Math.min(5, Number(rating) || 5)),
        featured,
        status,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        editing
          ? lang === 'ar'
            ? 'تعديل شهادة ولي الأمر / المتعلم'
            : 'Edit Family / Learner Testimonial'
          : lang === 'ar'
          ? 'إضافة شهادة جديدة للموقع'
          : 'Add New Testimonial'
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            id="tst-author"
            label={lang === 'ar' ? 'اسم ولي الأمر أو المتعلم' : 'Author Name'}
            placeholder={lang === 'ar' ? 'مثال: أم عمر / د. لينا' : 'e.g., Umm Omar / Dr. Lina'}
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            required
          />
          <Input
            id="tst-location"
            label={lang === 'ar' ? 'المدينة / الدولة (اختياري)' : 'City / Country (optional)'}
            placeholder={lang === 'ar' ? 'مثال: لندن، المملكة المتحدة' : 'e.g., London, UK'}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            id="tst-role-en"
            label={lang === 'ar' ? 'الصفة (إنجليزي)' : 'Role / Context (English)'}
            placeholder="Parent of 9-Year-Old · London"
            value={roleEn}
            onChange={(e) => setRoleEn(e.target.value)}
            required
          />
          <Input
            id="tst-role-ar"
            label={lang === 'ar' ? 'الصفة (عربي)' : 'Role / Context (Arabic)'}
            placeholder="والدة طالب (٩ سنوات) · لندن"
            value={roleAr}
            onChange={(e) => setRoleAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Textarea
            id="tst-quote-en"
            label={lang === 'ar' ? 'النص بالإنجليزية' : 'Quote (English)'}
            value={quoteEn}
            onChange={(e) => setQuoteEn(e.target.value)}
            rows={4}
            maxLength={420}
            required
          />
          <Textarea
            id="tst-quote-ar"
            label={lang === 'ar' ? 'النص بالعربية' : 'Quote (Arabic)'}
            value={quoteAr}
            onChange={(e) => setQuoteAr(e.target.value)}
            dir="rtl"
            className="font-arabic-content"
            rows={4}
            maxLength={420}
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Select
            id="tst-rating"
            label={lang === 'ar' ? 'التقييم' : 'Rating'}
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          >
            <option value="5">5 / 5</option>
            <option value="4">4 / 5</option>
            <option value="3">3 / 5</option>
          </Select>
          <Select
            id="tst-status"
            label={lang === 'ar' ? 'حالة النشر' : 'Status'}
            value={status}
            onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
          >
            <option value="published">{lang === 'ar' ? 'منشور على الرئيسية' : 'Published'}</option>
            <option value="draft">{lang === 'ar' ? 'مسودة (مخفي)' : 'Draft'}</option>
          </Select>
        </div>

        <label className="flex items-center gap-2.5 text-xs font-medium text-academy-navy cursor-pointer">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="rounded accent-academy-emerald w-4 h-4"
          />
          <span>
            {lang === 'ar'
              ? 'تمييز هذه الشهادة في الموضع الرئيسي بالصفحة'
              : 'Highlight as featured story on homepage'}
          </span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={busy}>
            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button type="submit" variant="secondary" size="sm" disabled={busy}>
            {busy
              ? lang === 'ar'
                ? 'جارٍ الحفظ...'
                : 'Saving...'
              : editing
              ? lang === 'ar'
                ? 'حفظ التعديلات'
                : 'Save Testimonial'
              : lang === 'ar'
              ? 'نشر الشهادة'
              : 'Create Testimonial'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
