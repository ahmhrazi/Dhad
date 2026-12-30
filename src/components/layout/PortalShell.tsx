import { useState, type ReactNode } from 'react';
import { Home, LogOut, Menu } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import type { PortalView } from '@/src/types/academy';
import { AcademyLogoMark, LanguageToggle } from '@/src/components/ui/AcademyUI';
import { Avatar, Breadcrumb, Drawer, Select } from '@/src/components/ui/FormPrimitives';
import { PWAInstallButton } from '@/src/components/ui/PWAComponents';
import { AlmMascotTrio } from '@/src/components/ui/AlmMascots';

export interface PortalNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: number;
}

interface PortalShellProps {
  portalTitle: string;
  portalSubtitle: string;
  activePortal: PortalView;
  isAdmin: boolean;
  onSwitchPortal: (next: PortalView) => void;
  navItems: PortalNavItem[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  userName: string;
  onGoHome: () => void;
  onSignOut: () => void;
  mobileBottomNav?: boolean;
  headerAction?: ReactNode;
  children: ReactNode;
}

const ADMIN_PORTAL_OPTIONS: { id: PortalView; en: string; ar: string }[] = [
  { id: 'student', en: 'Student View', ar: 'بوابة الطالب' },
  { id: 'parent', en: 'Parent View', ar: 'بوابة ولي الأمر' },
  { id: 'teacher', en: 'Teacher View', ar: 'بوابة المعلم' },
  { id: 'admin', en: 'Admin & Academic', ar: 'الإدارة والأكاديمية' },
  { id: 'finance', en: 'Finance', ar: 'الإدارة المالية' },
];

export function PortalShell({
  portalTitle,
  portalSubtitle,
  activePortal,
  isAdmin,
  onSwitchPortal,
  navItems,
  activeTab,
  onTabChange,
  userName,
  onGoHome,
  onSignOut,
  mobileBottomNav = false,
  headerAction,
  children,
}: PortalShellProps) {
  const { lang } = useI18n();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const currentNav = navItems.find((item) => item.id === activeTab);

  const renderNavList = (onItemClick?: () => void) => (
    <div className="space-y-1">
      {navItems.map((item) => {
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onTabChange(item.id);
              onItemClick?.();
            }}
            className={`w-full flex items-center justify-between gap-2.5 px-4 py-2.5 min-h-[46px] rounded-full text-sm font-extrabold transition-all duration-150 cursor-pointer ${
              active
                ? 'bg-[var(--green)] text-white shadow-[var(--shadow-sm)]'
                : 'text-[var(--muted)] hover:bg-white/80 hover:text-[var(--green)]'
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <span className={active ? 'text-[var(--gold)]' : 'text-[var(--green)]/80'}>{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge !== undefined && item.badge > 0 && (
              <span
                className={`text-[11px] font-mono tabular-nums font-bold shrink-0 ${
                  active ? 'text-[var(--gold)]' : 'text-[var(--green)]'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const isStudent = activePortal === 'student';

  return (
    <div
      className={`alm-playground-scope min-h-screen flex flex-col lg:flex-row bg-[var(--play-ivory)] ${
        isStudent ? 'play-confetti-soft' : ''
      }`}
    >
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col w-64 shrink-0 border-e-2 border-[#EDE2C8] sticky top-0 h-screen ${
          isStudent ? 'bg-[var(--play-cream)] play-confetti-soft' : 'bg-[var(--play-cream)]'
        }`}
      >
        <button
          type="button"
          onClick={onGoHome}
          className="px-5 h-[72px] border-b-2 border-[#EDE2C8] flex items-center gap-3 text-start hover:bg-[var(--play-sage-soft)]/50 transition-colors cursor-pointer shrink-0"
        >
          <AcademyLogoMark size={38} />
          <div className="min-w-0">
            <div className="font-display-editorial text-sm font-extrabold text-[var(--play-sage)] truncate">{portalTitle}</div>
            <div className="text-[11px] font-semibold text-[var(--play-muted)] truncate">{portalSubtitle}</div>
          </div>
        </button>

        <nav aria-label="Portal navigation" className="flex-1 p-3 overflow-y-auto space-y-4">
          {renderNavList()}
          {isStudent && (
            <div className="mx-1 p-3 rounded-[22px] bg-[var(--play-sage-soft)] border-2 border-white shadow-[0_4px_12px_rgba(47,93,70,0.08)] flex flex-col items-center gap-1.5 text-center">
              <AlmMascotTrio size={32} palette="playground" bounce={false} />
              <div className="text-[11px] font-extrabold text-[var(--play-sage)] leading-tight">
                {lang === 'ar' ? 'هيا نتعلم العربية!' : "Let's Learn Arabic!"}
              </div>
            </div>
          )}
        </nav>

        {/* Admin Role-Portal Preview Switcher */}
        {isAdmin && (
          <div className="p-3 border-t border-academy-border space-y-1.5">
            <div className="px-2 text-[11px] font-medium text-academy-subtle">
              {lang === 'ar' ? 'معاينة بوابات الأدوار' : 'Portal Switcher'}
            </div>
            <Select
              aria-label="Switch active portal view"
              value={activePortal}
              onChange={(e) => onSwitchPortal(e.target.value as PortalView)}
              className="py-2 text-xs min-h-[38px]"
            >
              {ADMIN_PORTAL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {lang === 'ar' ? opt.ar : opt.en}
                </option>
              ))}
            </Select>
          </div>
        )}

        <div className="p-3 border-t border-academy-border space-y-2.5 shrink-0">
          <div className="px-2 flex items-center gap-2.5 min-w-0">
            <Avatar name={userName} size="sm" tone="emerald" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-academy-navy truncate">{userName}</div>
              <div className="text-[11px] text-academy-subtle truncate">{portalSubtitle}</div>
            </div>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={onGoHome}
              className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-academy-muted hover:text-academy-navy hover:bg-academy-surface-muted border border-academy-border rounded-[10px] py-2 transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'الموقع' : 'Site'}</span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-academy-muted hover:text-academy-error hover:bg-academy-error-soft border border-academy-border rounded-[10px] py-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'خروج' : 'Sign Out'}</span>
            </button>
          </div>
          <PWAInstallButton variant="drawer" />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Desktop Contextual Header */}
        <header className="hidden lg:flex sticky top-0 z-20 h-16 bg-[var(--play-cream)]/92 backdrop-blur-md border-b-2 border-[#EDE2C8] px-8 items-center justify-between gap-6">
          <Breadcrumb
            items={[
              { label: portalTitle, onClick: () => onTabChange(navItems[0]?.id || activeTab) },
              ...(currentNav ? [{ label: currentNav.label }] : []),
            ]}
          />
          <div className="flex items-center gap-3 shrink-0">
            {headerAction}
            <PWAInstallButton variant="header" />
            <LanguageToggle />
          </div>
        </header>

        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-[var(--play-cream)]/95 backdrop-blur-md border-b-2 border-[#EDE2C8] px-4 h-15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-2 -ms-2 rounded-[12px] text-[var(--play-sage)] hover:bg-[var(--play-sage-soft)] transition-colors cursor-pointer shrink-0"
              aria-label="Open portal menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <AcademyLogoMark size={26} />
            <span className="font-display-editorial text-sm font-extrabold text-[var(--play-ink)] truncate">
              {currentNav?.label || portalTitle}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle />
          </div>
        </header>

        {/* Mobile Drawer */}
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title={portalTitle}
          side="start"
        >
          <div className="flex flex-col h-full justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 pb-4 border-b border-academy-border">
                <Avatar name={userName} size="sm" tone="emerald" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-academy-navy truncate">{userName}</div>
                  <div className="text-xs text-academy-subtle truncate">{portalSubtitle}</div>
                </div>
              </div>
              {renderNavList(() => setDrawerOpen(false))}
              {isAdmin && (
                <div className="pt-3 border-t border-academy-border space-y-1.5">
                  <div className="text-[11px] font-medium text-academy-subtle">
                    {lang === 'ar' ? 'معاينة بوابات الأدوار' : 'Portal Switcher'}
                  </div>
                  <Select
                    aria-label="Switch active portal view"
                    value={activePortal}
                    onChange={(e) => {
                      setDrawerOpen(false);
                      onSwitchPortal(e.target.value as PortalView);
                    }}
                    className="py-2 text-xs min-h-[38px]"
                  >
                    {ADMIN_PORTAL_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {lang === 'ar' ? opt.ar : opt.en}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </div>
            <div className="flex gap-2 pt-4 border-t border-academy-border">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onGoHome();
                }}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-academy-navy border border-academy-border rounded-[10px] py-2.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'الموقع' : 'Site'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onSignOut();
                }}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium text-academy-error border border-academy-error/25 bg-academy-error-soft rounded-[10px] py-2.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'خروج' : 'Sign Out'}</span>
              </button>
            </div>
          </div>
        </Drawer>

        {/* Main Content Viewport */}
        <main
          className={`flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 lg:py-8 ${
            mobileBottomNav ? 'pb-24 lg:pb-10' : 'pb-10'
          }`}
        >
          <div className="max-w-6xl mx-auto animate-gaa-in">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Navigation (Student Portal — Section 05 inspired) */}
      {mobileBottomNav && (
        <nav
          aria-label="Quick navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--play-cream)]/98 backdrop-blur-md border-t-2 border-[#EDE2C8] grid grid-cols-5 h-[70px] px-1.5 shadow-[0_-6px_22px_rgba(47,93,70,0.08)]"
        >
          {navItems.slice(0, 5).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold transition-colors cursor-pointer min-h-[44px] ${
                  active ? 'text-[var(--play-sage)]' : 'text-[var(--play-muted)]'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-11 h-7 rounded-full transition-all ${
                    active
                      ? 'bg-[var(--play-coral)] text-white shadow-[0_2px_0_rgba(217,94,66,0.35)]'
                      : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="truncate max-w-full px-1">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
