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

const ALM_LOGO_SRC =
  '/assets/aistudio/Meta_AI_981860969_1205244482414858_2114939280864144962_n_20261229_012133_c0869469.webp';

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
    'inline-flex items-center justify-center gap-2 font-medium rounded-[10px] transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-academy-emerald/50 focus-visible:ring-offset-1';
  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-academy-navy text-white hover:bg-academy-navy-light shadow-[var(--shadow-soft)]',
    secondary: 'bg-academy-emerald text-white hover:bg-academy-emerald-hover shadow-[var(--shadow-soft)]',
    outline:
      'border border-academy-border bg-academy-surface text-academy-navy hover:bg-academy-surface-muted hover:border-academy-border-strong',
    subtle: 'bg-academy-surface-muted text-academy-navy hover:bg-academy-border/70',
    ghost: 'text-academy-muted hover:text-academy-navy hover:bg-academy-surface-muted',
    danger: 'bg-academy-error text-white hover:opacity-90',
  };
  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'text-xs px-3.5 py-2 min-h-[36px]',
    md: 'text-sm px-4.5 py-2.5 min-h-[40px]',
    lg: 'text-sm px-6 py-3 min-h-[46px] font-semibold',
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
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
        className={`${
          height === 'sm' ? 'h-1.5' : 'h-2'
        } w-full bg-academy-surface-muted rounded-full overflow-hidden`}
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
    <div className="bg-academy-surface border border-academy-border rounded-[16px] px-6 py-12 text-center space-y-3.5">
      <div className="w-11 h-11 mx-auto rounded-[12px] bg-academy-canvas border border-academy-border flex items-center justify-center text-academy-navy">
        {icon}
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-academy-navy">{title}</h3>
        <p className="text-sm text-academy-subtle max-w-md mx-auto leading-relaxed">{description}</p>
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
        className={`animate-gaa-in w-full ${maxWidth} bg-academy-surface border border-academy-border rounded-[20px] shadow-[var(--shadow-overlay)] overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-academy-border shrink-0">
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
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-academy-muted hover:text-academy-navy border border-academy-border bg-academy-surface hover:bg-academy-surface-muted rounded-[10px] px-3 py-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] ${className}`}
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

export function AcademyLogoMark({ size = 34 }: { size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      aria-hidden="true"
      className="relative inline-flex items-center justify-center rounded-[22%] bg-[#FBF3DF] border border-[#E6DAC0] overflow-hidden shrink-0 shadow-[0_1px_3px_rgba(62,103,68,0.14)]"
    >
      <img
        src={ALM_LOGO_SRC}
        alt=""
        className="w-full h-full object-contain p-[2px] select-none pointer-events-none"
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
