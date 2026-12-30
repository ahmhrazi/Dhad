import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Info,
  X,
  Volume2,
  Loader2,
  Globe,
  AlertTriangle,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { playArabicSpeech, stopArabicSpeech } from '@/src/lib/arabicTts';
import { AlmMascot } from '@/src/components/ui/AlmMascots';

const ABC_LOGO_SRC = '/assets/abc/abc-logo-white.png';

/* ---------------- Toast Notification System ---------------- */

type ToastTone = 'success' | 'error' | 'warning' | 'info';

interface ToastMessage {
  id: string;
  tone: ToastTone;
  text: string;
}

interface ToastContextValue {
  notify: (text: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: ToastTone = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, tone, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        role="region"
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-5 end-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)] sm:w-full pointer-events-none"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className="pointer-events-auto animate-gaa-in flex items-start gap-3 bg-academy-surface border border-academy-border rounded-[14px] px-4 py-3.5 shadow-[var(--shadow-overlay)]"
          >
            {item.tone === 'success' && (
              <CheckCircle2 className="w-4 h-4 text-academy-success shrink-0 mt-0.5" />
            )}
            {item.tone === 'error' && (
              <AlertCircle className="w-4 h-4 text-academy-error shrink-0 mt-0.5" />
            )}
            {item.tone === 'warning' && (
              <AlertTriangle className="w-4 h-4 text-academy-warning shrink-0 mt-0.5" />
            )}
            {item.tone === 'info' && (
              <Info className="w-4 h-4 text-academy-info shrink-0 mt-0.5" />
            )}
            <p className="text-sm text-academy-ink leading-snug flex-1">{item.text}</p>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== item.id))}
              className="text-academy-subtle hover:text-academy-ink transition-colors cursor-pointer p-0.5 rounded-md"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

/* ---------------- Button ---------------- */

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'subtle';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-sans font-extrabold rounded-full transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 hover:-translate-y-0.5 active:scale-[.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gold-soft)]';
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[var(--gold)] text-[#2B2608] hover:brightness-105 shadow-[var(--shadow-md)]',
    secondary:
      'bg-[var(--green)] text-white hover:bg-[var(--green2)] shadow-[var(--shadow-sm)]',
    outline:
      'border-[3px] border-white bg-[var(--cream)] text-[var(--green)] shadow-[var(--shadow-sm)] hover:bg-[var(--sage)]',
    subtle: 'bg-[var(--sage)] text-[var(--green)] hover:bg-[var(--gold-soft)]',
    ghost: 'text-[var(--muted)] hover:text-[var(--green)] hover:bg-[var(--sage)]',
    danger: 'bg-alm-error text-white hover:opacity-92 shadow-[var(--shadow-sm)]',
  };
  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'text-xs px-4 py-2 min-h-[40px]',
    md: 'text-sm px-5 py-2.5 min-h-[46px]',
    lg: 'text-base px-7 py-3.5 min-h-[54px]',
  };
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}

/* ---------------- Progress Bar ---------------- */

export function ProgressBar({
  value,
  label,
  tone = 'emerald',
  height = 'md',
}: {
  value: number;
  label?: string;
  tone?: 'emerald' | 'navy' | 'gold';
  height?: 'sm' | 'md';
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const fillColor =
    tone === 'navy'
      ? 'bg-academy-navy'
      : tone === 'gold'
      ? 'bg-academy-gold'
      : 'bg-academy-emerald';
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <div className="flex items-center justify-between gap-2 text-xs text-academy-muted">
          <span className="truncate">{label}</span>
          <span className="font-mono tabular-nums text-academy-navy font-medium shrink-0">
            {clamped}%
          </span>
        </div>
      )}
      <div
        dir="ltr"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
        className={`${
          height === 'sm' ? 'h-2' : 'h-2.5'
        } w-full bg-alm-green-tint rounded-full overflow-hidden`}
      >
        <div
          className={`h-full ${fillColor} rounded-full transition-all duration-300 ease-out`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

/* ---------------- Empty & Skeleton States ---------------- */

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="sticker-card px-6 py-12 text-center space-y-4">
      <div className="flex items-center justify-center">
        <AlmMascot character="alif" size={56} bounce />
      </div>
      <div className="sr-only">{icon}</div>
      <div className="space-y-1">
        <h3 className="font-display-editorial text-xl font-extrabold text-[var(--ink)]">{title}</h3>
        <p className="text-sm font-semibold text-[var(--muted)] max-w-md mx-auto leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-1 flex justify-center">{action}</div>}
    </div>
  );
}

export function SkeletonRows({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-20 bg-academy-surface border border-academy-border rounded-[16px] p-5 flex items-center gap-4 animate-pulse"
        >
          <div className="w-10 h-10 rounded-[10px] bg-academy-surface-muted shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 bg-academy-surface-muted rounded w-1/3" />
            <div className="h-3 bg-academy-surface-muted rounded w-2/3" />
          </div>
          <div className="h-8 w-20 bg-academy-surface-muted rounded-[10px] shrink-0 hidden sm:block" />
        </div>
      ))}
    </div>
  );
}

/* ---------------- Modal ---------------- */

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-academy-navy/45 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`animate-gaa-in w-full ${maxWidth} sticker-card overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[var(--line)] shrink-0">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-academy-navy leading-snug">{title}</h3>
            {subtitle && (
              <p className="text-xs text-academy-subtle mt-0.5 leading-relaxed">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-academy-subtle hover:text-academy-navy hover:bg-academy-surface-muted transition-colors cursor-pointer p-1.5 rounded-[8px] shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Language Toggle ---------------- */

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, toggleLang } = useI18n();
  return (
    <button
      type="button"
      onClick={toggleLang}
      className={`inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--green)] border-2 border-white bg-[var(--cream)] hover:bg-[var(--gold-soft)] rounded-full px-3.5 py-2 shadow-[var(--shadow-sm)] transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px] ${className}`}
      aria-label="Toggle interface language between English and Arabic"
    >
      <Globe className="w-3.5 h-3.5 shrink-0" />
      <span>{lang === 'en' ? 'العربية' : 'EN'}</span>
    </button>
  );
}

/* ---------------- Arabic Pronunciation Button ---------------- */

export function ArabicAudioButton({
  text,
  label,
  size = 'sm',
  rate = 0.85,
}: {
  text: string;
  label?: string;
  size?: 'sm' | 'md';
  rate?: number;
}) {
  const [speaking, setSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePlay = () => {
    if (speaking || loading) {
      stopArabicSpeech();
      setLoading(false);
      setSpeaking(false);
      return;
    }
    void playArabicSpeech({
      text,
      rate,
      onLoading: (next) => setLoading(next),
      onStart: () => {
        setLoading(false);
        setSpeaking(true);
      },
      onEnd: () => {
        setLoading(false);
        setSpeaking(false);
      },
    });
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      className={`inline-flex items-center gap-1.5 font-medium rounded-[10px] border transition-all duration-150 cursor-pointer shrink-0 whitespace-nowrap ${
        size === 'md' ? 'text-sm px-3.5 py-2 min-h-[40px]' : 'text-xs px-2.5 py-1.5 min-h-[34px]'
      } ${
        speaking || loading
          ? 'border-academy-emerald bg-academy-emerald/10 text-academy-emerald'
          : 'border-academy-border bg-academy-surface text-academy-navy hover:bg-academy-surface-muted hover:border-academy-border-strong'
      }`}
      title="Listen to pronunciation"
      aria-label={label || 'Listen to Arabic pronunciation'}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin text-academy-emerald" />
      ) : (
        <Volume2 className={`w-3.5 h-3.5 shrink-0 ${speaking ? 'text-academy-emerald' : ''}`} />
      )}
      {label !== '' && <span>{label || 'Listen'}</span>}
    </button>
  );
}

/* ---------------- Brand Mark ---------------- */

export function AcademyLogoMark({ size = 36 }: { size?: number }) {
  return (
    <span
      dir="ltr"
      style={{ width: size, height: size }}
      aria-hidden="true"
      className="sticker relative inline-flex items-center justify-center rounded-[26%] bg-[#91B187] border-2 border-white overflow-hidden shrink-0"
    >
      <img
        src={ABC_LOGO_SRC}
        alt="Arabic Best Class Academy"
        className="w-full h-full object-contain p-[3px] select-none pointer-events-none"
      />
    </span>
  );
}

/* ---------------- Timezone Utility ---------------- */

export function formatUtcForTimezone(iso: string, tz?: string): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: tz || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    }).format(date);
  } catch {
    return iso;
  }
}
