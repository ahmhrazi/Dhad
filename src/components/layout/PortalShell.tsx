import { useState, type ReactNode } from 'react';
import { Home, LogOut, Menu } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import type { PortalView } from '@/src/types/academy';
import { AcademyLogoMark, LanguageToggle } from '@/src/components/ui/AcademyUI';
import { Avatar, Breadcrumb, Drawer, Select } from '@/src/components/ui/FormPrimitives';
import { PWAInstallButton } from '@/src/components/ui/PWAComponents';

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
  { id: 'guide', en: 'Illustrated Guide (PDF)', ar: 'الدليل المصور (PDF)' },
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
            className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 min-h-[40px] rounded-[10px] text-sm transition-all duration-150 cursor-pointer ${
              active
                ? 'bg-academy-navy text-white font-medium shadow-[var(--shadow-soft)]'
                : 'text-academy-muted hover:bg-academy-surface-muted hover:text-academy-navy'
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <span className={active ? 'text-white' : 'text-academy-subtle'}>{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </span>
            {item.badge !== undefined && item.badge > 0 && (
              <span
                className={`text-[11px] font-mono tabular-nums font-medium shrink-0 ${
                  active ? 'text-academy-gold' : 'text-academy-emerald'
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

  return (
    <div className="min-h-screen bg-academy-canvas flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-academy-surface border-e border-academy-border sticky top-0 h-screen">
        <button
          type="button"
          onClick={onGoHome}
          className="px-5 h-16 border-b border-academy-border flex items-center gap-2.5 text-start hover:bg-academy-canvas/60 transition-colors cursor-pointer shrink-0"
        >
          <AcademyLogoMark size={26} />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-academy-navy truncate">{portalTitle}</div>
            <div className="text-[11px] text-academy-subtle truncate">{portalSubtitle}</div>
          </div>
        </button>

        <nav aria-label="Portal navigation" className="flex-1 p-3 overflow-y-auto">
          {renderNavList()}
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
        <header className="hidden lg:flex sticky top-0 z-20 h-16 bg-academy-surface/95 backdrop-blur-md border-b border-academy-border px-8 items-center justify-between gap-6">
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
        <header className="lg:hidden sticky top-0 z-30 bg-academy-surface/95 backdrop-blur-md border-b border-academy-border px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-2 -ms-2 rounded-[10px] text-academy-navy hover:bg-academy-surface-muted transition-colors cursor-pointer shrink-0"
              aria-label="Open portal menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <AcademyLogoMark size={22} />
            <span className="text-sm font-semibold text-academy-navy truncate">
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

      {/* Mobile Bottom Navigation (Student Portal) */}
      {mobileBottomNav && (
        <nav
          aria-label="Quick navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-academy-surface/98 backdrop-blur-md border-t border-academy-border grid grid-cols-5 h-16 px-1"
        >
          {navItems.slice(0, 5).map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors cursor-pointer min-h-[44px] ${
                  active ? 'text-academy-emerald' : 'text-academy-subtle'
                }`}
              >
                {item.icon}
                <span className="truncate max-w-full px-1">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
