import { useState } from 'react';
import { Download, Share, Smartphone, WifiOff } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { useOnlineStatus, usePWAInstall } from '@/src/hooks/usePWA';
import { Button, Modal } from '@/src/components/ui/AcademyUI';

interface PWAInstallButtonProps {
  variant?: 'header' | 'drawer' | 'footer';
  className?: string;
}

export function PWAInstallButton({
  variant = 'header',
  className = '',
}: PWAInstallButtonProps) {
  const { lang } = useI18n();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const label =
    lang === 'ar'
      ? isIOS
        ? 'تثبيت التطبيق'
        : 'تثبيت التطبيق'
      : isIOS
      ? 'Install on iOS'
      : 'Install App';

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {variant === 'drawer' ? (
        <Button
          type="button"
          variant="outline"
          className={`w-full justify-center gap-2 ${className}`}
          onClick={handleClick}
        >
          {isIOS ? <Smartphone className="w-4 h-4 shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
          <span>{label}</span>
        </Button>
      ) : variant === 'footer' ? (
        <button
          type="button"
          onClick={handleClick}
          className={`inline-flex items-center gap-2 text-xs font-medium text-academy-emerald hover:text-academy-navy transition-colors cursor-pointer ${className}`}
        >
          {isIOS ? <Smartphone className="w-3.5 h-3.5 shrink-0" /> : <Download className="w-3.5 h-3.5 shrink-0" />}
          <span>{label}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          title={label}
          className={`inline-flex items-center gap-1.5 rounded-full border border-academy-border bg-academy-surface px-3 py-1.5 text-xs font-semibold text-academy-navy hover:border-academy-emerald hover:text-academy-emerald transition-colors cursor-pointer whitespace-nowrap ${className}`}
        >
          {isIOS ? <Smartphone className="w-3.5 h-3.5 shrink-0" /> : <Download className="w-3.5 h-3.5 shrink-0" />}
          <span>{label}</span>
        </button>
      )}

      <Modal
        open={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        title={lang === 'ar' ? 'تثبيت تطبيق Arabic Best Class على آيفون وآيباد' : 'Install Arabic Best Class on iPhone / iPad'}
      >
        <div className="space-y-4 text-sm text-academy-muted leading-relaxed">
          <p>
            {lang === 'ar'
              ? 'يمكنك إضافة أكاديمية Arabic Best Class إلى الشاشة الرئيسية لتعمل كتطبيق مستقل سريع الاستجابة:'
              : 'Add Arabic Best Class Academy directly to your Home Screen for a fast, full-screen app experience:'}
          </p>
          <ol className="space-y-3 bg-academy-canvas border border-academy-border rounded-[16px] p-4 text-academy-navy">
            <li className="flex items-start gap-2.5">
              <span className="font-mono font-semibold text-academy-emerald">1.</span>
              <span>
                {lang === 'ar' ? (
                  <>
                    اضغط على زر <strong>المشاركة</strong> <Share className="inline w-4 h-4 mx-0.5 text-academy-emerald" /> في شريط متصفح Safari.
                  </>
                ) : (
                  <>
                    Tap the <strong>Share</strong> icon <Share className="inline w-4 h-4 mx-0.5 text-academy-emerald" /> in Safari&apos;s toolbar.
                  </>
                )}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono font-semibold text-academy-emerald">2.</span>
              <span>
                {lang === 'ar' ? (
                  <>
                    مرر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                  </>
                ) : (
                  <>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </>
                )}
              </span>
            </li>
          </ol>
          <div className="flex justify-end">
            <Button variant="secondary" size="sm" onClick={() => setShowIOSGuide(false)}>
              {lang === 'ar' ? 'حسناً' : 'Got it'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export function OfflineIndicator() {
  const { lang } = useI18n();
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 inset-x-4 sm:inset-x-auto sm:end-5 z-50 flex items-center justify-center sm:justify-start gap-2 rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_12px_28px_rgba(180,83,9,0.28)]"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {lang === 'ar'
          ? 'وضع عدم الاتصال — يتم استخدام البيانات المحفوظة'
          : 'Offline Mode — Cached resources active'}
      </span>
    </div>
  );
}
