import {
  useEffect,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Info,
  Loader2,
  X,
} from 'lucide-react';

/* ---------------- Surface Card ---------------- */

export function Card({
  children,
  className = '',
  padding = 'md',
}: {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}) {
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  };
  return (
    <div
      className={`sticker-card ${paddings[padding]} ${className}`}
    >
      {children}
    </div>
  );
}

/* ---------------- Unified Metric Strip (Single Surface, Clean Dividers) ---------------- */

export interface StatItem {
  label: string;
  value: string | number;
  helper?: ReactNode;
  tone?: 'navy' | 'emerald' | 'gold' | 'muted';
}

export function StatStrip({ items, className = '' }: { items: StatItem[]; className?: string }) {
  const toneClass = (tone?: StatItem['tone']) => {
    if (tone === 'emerald') return 'text-academy-emerald';
    if (tone === 'gold') return 'text-academy-gold';
    if (tone === 'muted') return 'text-academy-muted';
    return 'text-academy-navy';
  };
  const cols =
    items.length === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : items.length === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : 'grid-cols-2 lg:grid-cols-4';

  return (
    <div
      className={`sticker-card overflow-hidden grid ${cols} divide-y sm:divide-y-0 sm:divide-x divide-[var(--line)] rtl:sm:divide-x-reverse ${className}`}
    >
      {items.map((item, idx) => (
        <div key={idx} className="p-5 sm:px-6 sm:py-5 space-y-1.5 min-w-0">
          <div className="text-xs font-medium text-academy-subtle truncate">{item.label}</div>
          <div
            className={`text-xl sm:text-2xl font-semibold font-mono tabular-nums leading-tight truncate ${toneClass(
              item.tone
            )}`}
          >
            {item.value}
          </div>
          {item.helper && (
            <div className="text-xs text-academy-muted leading-snug pt-0.5">{item.helper}</div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Semantic Inline Status Label (Zero-Pill, Icon + Text) ---------------- */

export type SemanticTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

export function StatusText({
  tone = 'neutral',
  label,
  className = '',
}: {
  tone?: SemanticTone;
  label: string;
  className?: string;
}) {
  const map: Record<SemanticTone, { text: string; icon: ReactNode }> = {
    success: {
      text: 'text-academy-success',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
    },
    warning: {
      text: 'text-academy-warning',
      icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" />,
    },
    error: {
      text: 'text-academy-error',
      icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" />,
    },
    info: {
      text: 'text-academy-info',
      icon: <Info className="w-3.5 h-3.5 shrink-0" />,
    },
    neutral: {
      text: 'text-academy-subtle',
      icon: null,
    },
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${map[tone].text} ${className}`}
    >
      {map[tone].icon}
      <span>{label}</span>
    </span>
  );
}

/* ---------------- Alert Banner (No Thick Left Borders) ---------------- */

export function Alert({
  tone = 'info',
  title,
  children,
  className = '',
}: {
  tone?: Exclude<SemanticTone, 'neutral'>;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const styles: Record<Exclude<SemanticTone, 'neutral'>, string> = {
    success: 'bg-academy-success-soft border-academy-success/25 text-academy-navy',
    warning: 'bg-academy-warning-soft border-academy-warning/30 text-academy-navy',
    error: 'bg-academy-error-soft border-academy-error/25 text-academy-error',
    info: 'bg-academy-info-soft border-academy-info/25 text-academy-navy',
  };
  const icons: Record<Exclude<SemanticTone, 'neutral'>, ReactNode> = {
    success: <CheckCircle2 className="w-4 h-4 text-academy-success shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-4 h-4 text-academy-warning shrink-0 mt-0.5" />,
    error: <AlertCircle className="w-4 h-4 text-academy-error shrink-0 mt-0.5" />,
    info: <Info className="w-4 h-4 text-academy-info shrink-0 mt-0.5" />,
  };
  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-[20px] border px-4 py-3.5 text-xs sm:text-sm leading-relaxed ${styles[tone]} ${className}`}
    >
      {icons[tone]}
      <div className="space-y-0.5 min-w-0">
        {title && <div className="font-semibold">{title}</div>}
        <div>{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Form Fields ---------------- */

const fieldBase =
  'w-full rounded-2xl border-[3px] border-[var(--line)] bg-white px-4 py-2.5 text-sm sm:text-[15px] font-semibold text-[var(--ink)] placeholder:text-[var(--muted)]/70 outline-none transition-all duration-150 focus:border-[var(--gold)] focus:ring-4 focus:ring-[var(--gold-soft)] disabled:opacity-55 disabled:cursor-not-allowed';

export function FieldLabel({
  label,
  htmlFor,
  hint,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 mb-1.5">
      <label htmlFor={htmlFor} className="text-xs font-extrabold text-[var(--ink)]">
        {label}
      </label>
      {hint && <span className="text-[11px] font-semibold text-[var(--muted)]">{hint}</span>}
    </div>
  );
}

export function Input({
  className = '',
  label,
  hint,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  error?: string;
}) {
  const input = (
    <input
      className={`${fieldBase} min-h-[50px] ${
        error ? 'border-alm-coral focus:border-alm-coral focus:ring-[var(--coral-soft)]' : ''
      } ${className}`}
      {...props}
    />
  );
  if (!label && !error) return input;
  return (
    <div>
      {label && <FieldLabel label={label} htmlFor={props.id} hint={hint} />}
      {input}
      {error && <p className="mt-1 text-xs text-academy-error">{error}</p>}
    </div>
  );
}

export function Select({
  className = '',
  label,
  hint,
  error,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  hint?: string;
  error?: string;
}) {
  const el = (
    <select
      className={`${fieldBase} min-h-[50px] cursor-pointer ${
        error ? 'border-alm-coral focus:border-alm-coral focus:ring-[var(--coral-soft)]' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  );
  if (!label && !error) return el;
  return (
    <div>
      {label && <FieldLabel label={label} htmlFor={props.id} hint={hint} />}
      {el}
      {error && <p className="mt-1 text-xs text-academy-error">{error}</p>}
    </div>
  );
}

export function Textarea({
  className = '',
  label,
  hint,
  error,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  hint?: string;
  error?: string;
}) {
  const el = (
    <textarea
      className={`${fieldBase} min-h-[96px] leading-relaxed ${
        error ? 'border-alm-coral focus:border-alm-coral focus:ring-alm-coral-tint' : ''
      } ${className}`}
      {...props}
    />
  );
  if (!label && !error) return el;
  return (
    <div>
      {label && <FieldLabel label={label} htmlFor={props.id} hint={hint} />}
      {el}
      {error && <p className="mt-1 text-xs text-alm-coral">{error}</p>}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <label
      className={`flex items-start justify-between gap-4 ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      <div className="space-y-0.5 min-w-0">
        <div className="text-sm font-medium text-alm-ink">{label}</div>
        {description && <div className="text-xs text-alm-ink-soft leading-relaxed">{description}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 cursor-pointer ${
          checked ? 'bg-alm-green' : 'bg-academy-border-strong'
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-alm-cream shadow transition duration-200 ease-in-out ${
            checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </label>
  );
}

/* ---------------- Segmented Tabs ---------------- */

export interface TabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function Tabs<T extends string>({
  options,
  value,
  onChange,
  className = '',
}: {
  options: TabOption<T>[];
  value: T;
  onChange: (next: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={`inline-flex items-center gap-1 p-1 bg-alm-green-tint/70 border border-alm-green-tint rounded-full overflow-x-auto max-w-full no-scrollbar ${className}`}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-full transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 min-h-[38px] ${
              active
                ? 'bg-alm-green text-alm-ivory shadow-[var(--alm-shadow-card)]'
                : 'text-alm-ink-soft hover:text-alm-green'
            }`}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={`font-mono tabular-nums text-[11px] ${
                  active ? 'text-alm-gold' : 'text-alm-ink-soft'
                }`}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- Slide-over Drawer ---------------- */

export function Drawer({
  open,
  onClose,
  title,
  children,
  side = 'end',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  side?: 'start' | 'end';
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
  const pos = side === 'start' ? 'start-0 border-e' : 'end-0 border-s';
  return (
    <div
      className="fixed inset-0 z-50 bg-academy-navy/40 backdrop-blur-[2px] flex"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`animate-gaa-drawer fixed top-0 bottom-0 ${pos} w-[86vw] max-w-xs bg-academy-surface border-academy-border shadow-[var(--shadow-overlay)] flex flex-col`}
      >
        <div className="px-5 h-16 border-b border-academy-border flex items-center justify-between gap-3 shrink-0">
          <span className="font-semibold text-sm text-academy-navy truncate">{title}</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[8px] text-academy-subtle hover:text-academy-navy hover:bg-academy-surface-muted transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Avatar ---------------- */

export function Avatar({
  name,
  src,
  size = 'md',
  tone = 'navy',
}: {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'navy' | 'emerald';
}) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-16 h-16 text-lg',
  };
  const initials = name
    .split(/\s+/)
    .filter((part) => part && !part.endsWith('.'))
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size]} rounded-full object-cover object-top border border-academy-border shrink-0 bg-academy-surface-muted`}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizes[size]} rounded-full shrink-0 flex items-center justify-center font-semibold text-white ${
        tone === 'emerald' ? 'bg-academy-emerald' : 'bg-academy-navy'
      }`}
    >
      {initials || 'G'}
    </div>
  );
}

/* ---------------- Breadcrumb ---------------- */

export function Breadcrumb({ items }: { items: { label: string; onClick?: () => void }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-academy-subtle min-w-0">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}_${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
            {idx > 0 && <ChevronRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180 opacity-60" />}
            {item.onClick && !isLast ? (
              <button
                type="button"
                onClick={item.onClick}
                className="hover:text-academy-navy transition-colors cursor-pointer truncate"
              >
                {item.label}
              </button>
            ) : (
              <span className={`truncate ${isLast ? 'text-academy-navy font-medium' : ''}`}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

/* ---------------- Loading & Error States ---------------- */

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-academy-muted">
      <Loader2 className="w-5 h-5 animate-spin text-academy-emerald" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function ErrorState({
  title,
  description,
  onRetry,
  retryLabel = 'Try Again',
}: {
  title: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div className="bg-academy-error-soft border border-academy-error/25 rounded-[16px] p-6 sm:p-8 text-center space-y-3">
      <AlertCircle className="w-6 h-6 text-academy-error mx-auto" />
      <h3 className="text-base font-semibold text-academy-navy">{title}</h3>
      <p className="text-sm text-academy-muted max-w-md mx-auto">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 inline-flex items-center px-4 py-2 rounded-[10px] bg-academy-navy text-white text-xs font-medium hover:bg-academy-navy-light cursor-pointer"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-academy-surface border border-academy-border rounded-[16px] p-6 space-y-3 animate-pulse">
      <div className="h-3.5 bg-academy-surface-muted rounded w-1/4" />
      <div className="h-6 bg-academy-surface-muted rounded w-2/3" />
      <div className="h-3 bg-academy-surface-muted rounded w-full" />
      <div className="h-3 bg-academy-surface-muted rounded w-5/6" />
    </div>
  );
}
