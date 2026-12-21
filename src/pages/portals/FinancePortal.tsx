import { useCallback, useEffect, useMemo, useState } from 'react';
import { CreditCard, KeyRound, Receipt, Tag } from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { auth } from '@/src/lib/firebase';
import { fetchEntitlements, fetchOrders, refundOrderAdmin } from '@/src/services/academyService';
import { SEED_PLANS } from '@/src/data/seedCatalog';
import {
  couponCodes,
  type Entitlement,
  type Order,
  type Plan,
  type PortalView,
  type UserAccount,
} from '@/src/types/academy';
import { PortalShell, type PortalNavItem } from '@/src/components/layout/PortalShell';
import { Button, EmptyState, SkeletonRows, useToast } from '@/src/components/ui/AcademyUI';
import {
  Alert,
  Card,
  StatStrip,
  StatusText,
  type SemanticTone,
} from '@/src/components/ui/FormPrimitives';
import { DataTable, type DataTableColumn } from '@/src/components/ui/DataTable';

interface FinancePortalProps {
  account: UserAccount;
  plans: Plan[];
  isAdmin: boolean;
  activePortal: PortalView;
  onSwitchPortal: (next: PortalView) => void;
  onGoHome: () => void;
  onSignOut: () => void;
}

function orderStatusTone(status: string): SemanticTone {
  const s = status.toLowerCase();
  if (s === 'paid' || s === 'completed') return 'success';
  if (s === 'refunded' || s === 'cancelled') return 'error';
  if (s === 'pending') return 'warning';
  return 'neutral';
}

function entitlementStatusTone(status: string): SemanticTone {
  const s = status.toLowerCase();
  if (s === 'active') return 'success';
  if (s === 'revoked' || s === 'expired') return 'error';
  return 'warning';
}

export function FinancePortal({
  account,
  plans,
  isAdmin,
  activePortal,
  onSwitchPortal,
  onGoHome,
  onSignOut,
}: FinancePortalProps) {
  const { lang, t } = useI18n();
  const { notify } = useToast();
  const [tab, setTab] = useState('orders');
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);

  const displayPlans = plans.length > 0 ? plans : SEED_PLANS;

  const loadData = useCallback(async () => {
    if (!auth.currentUser || auth.currentUser.uid !== account.uid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [ord, ent] = await Promise.all([
        fetchOrders(account.uid, isAdmin),
        fetchEntitlements(account.uid, isAdmin),
      ]);
      setOrders(ord);
      setEntitlements(ent);
    } catch {
      notify(
        lang === 'ar' ? 'تعذر تحميل السجلات المالية.' : 'Could not load finance records.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [account.uid, isAdmin, lang, notify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const paidRevenue = useMemo(
    () => orders.filter((o) => o.status === 'paid').reduce((acc, cur) => acc + cur.totalUsd, 0),
    [orders]
  );

  const activeEntitlementsCount = useMemo(
    () => entitlements.filter((e) => e.status === 'active').length,
    [entitlements]
  );

  const handleRefund = useCallback(
    async (order: Order) => {
      const linkedEnt = entitlements.find((e) => e.orderId === order.id);
      try {
        await refundOrderAdmin(account.uid, order.id, linkedEnt?.id);
        await loadData();
        notify(`Order ${order.orderNumber} refunded and entitlement revoked.`, 'info');
      } catch {
        notify('Refund failed. Admin permissions required.', 'error');
      }
    },
    [account.uid, entitlements, loadData, notify]
  );

  const orderColumns: DataTableColumn<Order>[] = useMemo(
    () => [
      {
        key: 'invoice',
        header: lang === 'ar' ? 'رقم الفاتورة' : 'Invoice',
        sortable: true,
        sortValue: (o) => o.orderNumber,
        render: (o) => (
          <span className="font-mono text-xs font-medium text-academy-navy">{o.orderNumber}</span>
        ),
      },
      {
        key: 'plan',
        header: lang === 'ar' ? 'الخطة' : 'Plan',
        sortable: true,
        sortValue: (o) => o.planName || o.planId,
        hideOnMobileCard: true,
        render: (o) => <span className="text-academy-ink font-medium">{o.planName || o.planId}</span>,
      },
      {
        key: 'total',
        header: lang === 'ar' ? 'الإجمالي' : 'Total',
        sortable: true,
        sortValue: (o) => o.totalUsd,
        align: 'end',
        render: (o) => (
          <span className="font-mono tabular-nums font-medium text-academy-navy">
            ${o.totalUsd.toFixed(2)}
          </span>
        ),
      },
      {
        key: 'status',
        header: lang === 'ar' ? 'الحالة' : 'Status',
        sortable: true,
        sortValue: (o) => o.status,
        render: (o) => (
          <StatusText
            tone={orderStatusTone(o.status)}
            label={o.status.charAt(0).toUpperCase() + o.status.slice(1)}
          />
        ),
      },
      {
        key: 'action',
        header: lang === 'ar' ? 'إجراء' : 'Action',
        align: 'end',
        render: (o) =>
          o.status === 'paid' && isAdmin ? (
            <Button size="sm" variant="outline" onClick={() => handleRefund(o)}>
              {lang === 'ar' ? 'استرداد وسحب' : 'Refund & Revoke'}
            </Button>
          ) : (
            <span className="text-xs text-academy-subtle">—</span>
          ),
      },
    ],
    [handleRefund, isAdmin, lang]
  );

  const entitlementColumns: DataTableColumn<Entitlement>[] = useMemo(
    () => [
      {
        key: 'id',
        header: lang === 'ar' ? 'المعرّف' : 'ID',
        render: (e) => <span className="font-mono text-xs text-academy-navy break-all">{e.id}</span>,
      },
      {
        key: 'scope',
        header: lang === 'ar' ? 'نطاق الوصول' : 'Scope',
        sortable: true,
        sortValue: (e) => e.accessScope,
        hideOnMobileCard: true,
        render: (e) => (
          <span className="font-mono text-xs font-medium text-academy-ink">{e.accessScope}</span>
        ),
      },
      {
        key: 'order',
        header: lang === 'ar' ? 'الطلب المرتبط' : 'Order',
        render: (e) => <span className="font-mono text-xs text-academy-subtle break-all">{e.orderId}</span>,
      },
      {
        key: 'status',
        header: lang === 'ar' ? 'الحالة' : 'Status',
        sortable: true,
        sortValue: (e) => e.status,
        align: 'end',
        render: (e) => (
          <StatusText
            tone={entitlementStatusTone(e.status)}
            label={e.status.charAt(0).toUpperCase() + e.status.slice(1)}
          />
        ),
      },
    ],
    [lang]
  );

  const navItems: PortalNavItem[] = [
    {
      id: 'orders',
      label: lang === 'ar' ? 'الطلبات والمدفوعات' : 'Orders & Payments',
      icon: <Receipt className="w-4 h-4" />,
    },
    {
      id: 'entitlements',
      label: lang === 'ar' ? 'الاستحقاقات' : 'Entitlements',
      icon: <KeyRound className="w-4 h-4" />,
    },
    {
      id: 'plans',
      label: lang === 'ar' ? 'الخطط والأسعار' : 'Plans',
      icon: <CreditCard className="w-4 h-4" />,
    },
    {
      id: 'coupons',
      label: lang === 'ar' ? 'أكواد الخصم' : 'Coupons',
      icon: <Tag className="w-4 h-4" />,
    },
  ];

  return (
    <PortalShell
      portalTitle={lang === 'ar' ? 'الإدارة المالية' : 'Finance Portal'}
      portalSubtitle="Sandbox Commerce"
      activePortal={activePortal}
      isAdmin={isAdmin}
      onSwitchPortal={onSwitchPortal}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      userName={account.displayName}
      onGoHome={onGoHome}
      onSignOut={onSignOut}
    >
      {loading ? (
        <SkeletonRows count={3} />
      ) : (
        <div className="space-y-6">
          {/* Page Header */}
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-semibold text-academy-navy tracking-tight">
              {lang === 'ar' ? 'المالية والاشتراكات' : 'Finance & Commerce Console'}
            </h1>
            <p className="text-xs sm:text-sm text-academy-subtle max-w-2xl">
              {lang === 'ar'
                ? 'إدارة الطلبات، وسجلات الاستحقاقات، وباقات التسعير وأكواد الخصم ضمن بيئة دفع تجريبية معزولة.'
                : 'Track sandbox orders, entitlement lifecycle, pricing plans, and discount codes separately from academics.'}
            </p>
          </div>

          <Alert tone="warning" title={lang === 'ar' ? 'بيئة دفع تجريبية معزولة' : 'Isolated Sandbox Billing'}>
            {t.sandboxNotice}{' '}
            {lang === 'ar'
              ? 'مفصولة بالكامل عن تقييم الطلاب وتعديل المناهج.'
              : 'Separated strictly from academic grading and curriculum editing.'}
          </Alert>

          <StatStrip
            items={[
              {
                label: lang === 'ar' ? 'إجمالي الإيرادات التجريبية' : 'Sandbox Gross Revenue',
                value: `$${paidRevenue.toFixed(2)}`,
                helper: lang === 'ar' ? 'الطلبات المدفوعة فقط' : 'Paid sandbox orders only',
                tone: 'navy',
              },
              {
                label: lang === 'ar' ? 'إجمالي الطلبات' : 'Orders',
                value: orders.length,
                helper: `${orders.filter((o) => o.status === 'refunded').length} ${
                  lang === 'ar' ? 'مستردة' : 'refunded'
                }`,
                tone: 'navy',
              },
              {
                label: lang === 'ar' ? 'الاستحقاقات النشطة' : 'Active Entitlements',
                value: activeEntitlementsCount,
                helper: `${entitlements.length} ${lang === 'ar' ? 'إجمالي السجلات' : 'total records'}`,
                tone: 'emerald',
              },
            ]}
          />

          {/* Orders & Payments Tab */}
          {tab === 'orders' && (
            <DataTable
              rows={orders}
              columns={orderColumns}
              rowKey={(o) => o.id}
              searchPlaceholder={
                lang === 'ar' ? 'ابحث برقم الفاتورة أو الخطة…' : 'Search invoice or plan…'
              }
              searchText={(o) => `${o.orderNumber} ${o.planName || o.planId} ${o.status}`}
              filterLabel={lang === 'ar' ? 'الحالة' : 'Status'}
              filterOptions={[
                { value: 'paid', label: lang === 'ar' ? 'مدفوع' : 'Paid' },
                { value: 'pending', label: lang === 'ar' ? 'قيد الانتظار' : 'Pending' },
                { value: 'refunded', label: lang === 'ar' ? 'مسترد' : 'Refunded' },
              ]}
              filterValue={(o) => o.status}
              mobileTitle={(o) => o.planName || o.planId}
              emptyMessage={lang === 'ar' ? 'لا توجد طلبات تجريبية بعد.' : 'No sandbox orders yet.'}
            />
          )}

          {/* Entitlements Tab */}
          {tab === 'entitlements' && (
            <DataTable
              rows={entitlements}
              columns={entitlementColumns}
              rowKey={(e) => e.id}
              searchPlaceholder={
                lang === 'ar' ? 'ابحث بالمعرّف أو النطاق…' : 'Search entitlement ID or scope…'
              }
              searchText={(e) => `${e.id} ${e.accessScope} ${e.orderId}`}
              filterLabel={lang === 'ar' ? 'الحالة' : 'Status'}
              filterOptions={[
                { value: 'active', label: lang === 'ar' ? 'نشط' : 'Active' },
                { value: 'revoked', label: lang === 'ar' ? 'مسحوب' : 'Revoked' },
                { value: 'expired', label: lang === 'ar' ? 'منتهٍ' : 'Expired' },
              ]}
              filterValue={(e) => e.status}
              mobileTitle={(e) => e.accessScope}
              emptyMessage={
                lang === 'ar' ? 'لا توجد استحقاقات مسجلة بعد.' : 'No entitlements recorded yet.'
              }
            />
          )}

          {/* Plans Tab */}
          {tab === 'plans' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {displayPlans.map((p) => (
                <Card key={p.id} className="space-y-3 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="text-sm font-semibold text-academy-navy">
                      {lang === 'ar' ? p.nameAr : p.nameEn}
                    </div>
                    <div className="text-xs text-academy-subtle">
                      {p.billingType.replace('_', ' ')}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-academy-border space-y-1">
                    <div className="text-2xl font-mono font-semibold tabular-nums text-academy-navy">
                      ${p.priceUsd}
                    </div>
                    <div className="text-xs text-academy-muted">
                      {p.liveCreditsMonthly ?? 0}{' '}
                      {lang === 'ar' ? 'حصة مباشرة / شهرياً' : 'live credits / month'}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Coupons Tab */}
          {tab === 'coupons' && (
            <div className="grid sm:grid-cols-2 gap-4">
              {Object.entries(couponCodes).length === 0 ? (
                <EmptyState
                  icon={<Tag className="w-5 h-5" />}
                  title={lang === 'ar' ? 'لا توجد أكواد خصم' : 'No coupons configured'}
                  description={
                    lang === 'ar'
                      ? 'لا توجد أكواد خصم متاحة حالياً.'
                      : 'There are currently no discount codes configured.'
                  }
                />
              ) : (
                Object.entries(couponCodes).map(([code, rate]) => (
                  <Card key={code} padding="sm" className="flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <div className="text-xs text-academy-subtle">
                        {lang === 'ar' ? 'كود الخصم' : 'Coupon Code'}
                      </div>
                      <div className="font-mono font-semibold text-base text-academy-navy tracking-wide">
                        {code}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="font-mono tabular-nums font-semibold text-lg text-academy-emerald">
                        {Math.round(rate * 100)}%
                      </div>
                      <div className="text-[11px] text-academy-subtle">
                        {lang === 'ar' ? 'نسبة الخصم' : 'discount'}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </PortalShell>
  );
}
