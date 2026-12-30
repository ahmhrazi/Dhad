import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Eye,
  KeyRound,
  Receipt,
  RotateCcw,
  Settings2,
  Tag,
  XCircle,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { auth } from '@/src/lib/firebase';
import { paymentProvider, type PaymentGatewayStatusResult } from '@/src/lib/adapters';
import {
  DEFAULT_PAYMENT_SETTINGS,
  fetchEntitlements,
  fetchOrders,
  fetchPaymentSettings,
  refundOrderAdmin,
  reviewOrderAdmin,
  savePaymentSettingsAdmin,
} from '@/src/services/academyService';
import { SEED_PLANS } from '@/src/data/seedCatalog';
import {
  couponCodes,
  type Entitlement,
  type Order,
  type PaymentSettings,
  type Plan,
  type PortalView,
  type UserAccount,
} from '@/src/types/academy';
import { PortalShell, type PortalNavItem } from '@/src/components/layout/PortalShell';
import { AttachmentPreview } from '@/src/components/ui/AttachmentPreview';
import { Button, EmptyState, Modal, SkeletonRows, useToast } from '@/src/components/ui/AcademyUI';
import {
  Alert,
  Card,
  Input,
  Select,
  StatStrip,
  StatusText,
  Switch,
  Textarea,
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

function paymentMethodLabel(order: Order, lang: 'ar' | 'en'): string {
  if (order.paymentMethod === 'bank_transfer' || order.provider === 'bank_transfer') {
    return lang === 'ar' ? 'تحويل بنكي / محفظة' : 'Bank / Wallet';
  }
  if (order.paymentMethod === 'online_card' || order.provider === 'stripe') {
    return lang === 'ar' ? 'دفع إلكتروني' : 'Online Card';
  }
  return lang === 'ar' ? 'تجريبي (Sandbox)' : 'Sandbox';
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
  const { lang } = useI18n();
  const { notify } = useToast();
  const [tab, setTab] = useState('orders');
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [gatewayStatus, setGatewayStatus] = useState<PaymentGatewayStatusResult | null>(null);
  const [checkingGateway, setCheckingGateway] = useState(false);

  // Payment settings state
  const [settings, setSettings] = useState<PaymentSettings>(DEFAULT_PAYMENT_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);

  // Order review modal
  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);

  const displayPlans = plans.length > 0 ? plans : SEED_PLANS;

  const refreshGatewayStatus = useCallback(async () => {
    if (!auth.currentUser) return;
    setCheckingGateway(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const status = await paymentProvider.getGatewayStatus(token);
      setGatewayStatus(status);
    } catch {
      // keep previous status silently
    } finally {
      setCheckingGateway(false);
    }
  }, []);

  const loadData = useCallback(async () => {
    if (!auth.currentUser || auth.currentUser.uid !== account.uid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [ord, ent, pSettings] = await Promise.all([
        fetchOrders(account.uid, isAdmin),
        fetchEntitlements(account.uid, isAdmin),
        fetchPaymentSettings(),
      ]);
      setOrders(ord);
      setEntitlements(ent);
      setSettings(pSettings);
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
    void refreshGatewayStatus();
  }, [loadData, refreshGatewayStatus]);

  const paidRevenue = useMemo(
    () => orders.filter((o) => o.status === 'paid').reduce((acc, cur) => acc + cur.totalUsd, 0),
    [orders]
  );

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'pending').length,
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
        notify(
          lang === 'ar'
            ? `تم استرداد الطلب ${order.orderNumber} وسحب الاستحقاق.`
            : `Order ${order.orderNumber} refunded and entitlement revoked.`,
          'info'
        );
      } catch {
        notify(
          lang === 'ar'
            ? 'تعذر تنفيذ الاسترداد. يتطلب صلاحية مالية/إدارية.'
            : 'Refund failed. Admin permissions required.',
          'error'
        );
      }
    },
    [account.uid, entitlements, lang, loadData, notify]
  );

  const handleDecision = async (decision: 'approved' | 'rejected') => {
    if (!reviewOrder) return;
    setReviewBusy(true);
    try {
      const matchedPlan = displayPlans.find((p) => p.id === reviewOrder.planId);
      await reviewOrderAdmin({
        actorUid: account.uid,
        order: reviewOrder,
        decision,
        adminNote: reviewNote,
        planCode: matchedPlan?.code,
      });
      setReviewOrder(null);
      setReviewNote('');
      await loadData();
      notify(
        decision === 'approved'
          ? lang === 'ar'
            ? 'تم اعتماد الدفع وتفعيل اشتراك المتعلم بنجاح.'
            : 'Payment approved and entitlement activated.'
          : lang === 'ar'
          ? 'تم رفض طلب الدفع وإشعار المستخدم.'
          : 'Order rejected and buyer notified.',
        decision === 'approved' ? 'success' : 'info'
      );
    } catch {
      notify(
        lang === 'ar' ? 'تعذر تحديث حالة الطلب.' : 'Could not update order status.',
        'error'
      );
    } finally {
      setReviewBusy(false);
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await savePaymentSettingsAdmin(account.uid, {
        bankTransferEnabled: settings.bankTransferEnabled,
        bankName: settings.bankName,
        accountHolder: settings.accountHolder,
        ibanOrAccount: settings.ibanOrAccount,
        walletNote: settings.walletNote,
        onlineEnabled: settings.onlineEnabled,
        onlineGatewayLabel: settings.onlineGatewayLabel,
        sandboxFallbackEnabled: settings.sandboxFallbackEnabled,
      });
      notify(
        lang === 'ar' ? 'تم حفظ إعدادات الدفع بنجاح.' : 'Payment settings saved.',
        'success'
      );
    } catch {
      notify(
        lang === 'ar'
          ? 'تعذر حفظ الإعدادات. يتطلب صلاحية المدير المالي أو الأدمن.'
          : 'Could not save payment settings. Finance/admin permission required.',
        'error'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const orderColumns: DataTableColumn<Order>[] = useMemo(
    () => [
      {
        key: 'invoice',
        header: lang === 'ar' ? 'رقم الفاتورة' : 'Invoice',
        sortable: true,
        sortValue: (o) => o.orderNumber,
        render: (o) => (
          <div className="space-y-0.5">
            <div className="font-mono text-xs font-medium text-academy-navy">{o.orderNumber}</div>
            {o.paymentRef && (
              <div className="font-mono text-[10px] text-academy-subtle truncate max-w-[140px]">
                {o.paymentRef}
              </div>
            )}
          </div>
        ),
      },
      {
        key: 'plan',
        header: lang === 'ar' ? 'الخطة' : 'Plan',
        sortable: true,
        sortValue: (o) => o.planName || o.planId,
        hideOnMobileCard: true,
        render: (o) => (
          <div className="space-y-0.5">
            <div className="text-academy-ink font-medium">{o.planName || o.planId}</div>
            <div className="text-[11px] text-academy-subtle">
              {paymentMethodLabel(o, lang)}
              {o.buyerEmail ? ` · ${o.buyerEmail}` : ''}
            </div>
          </div>
        ),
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
            label={
              o.status === 'pending'
                ? lang === 'ar'
                  ? 'قيد المراجعة'
                  : 'Pending'
                : o.status === 'paid'
                ? lang === 'ar'
                  ? 'مدفوع'
                  : 'Paid'
                : o.status === 'refunded'
                ? lang === 'ar'
                  ? 'مسترد'
                  : 'Refunded'
                : lang === 'ar'
                ? 'ملغي'
                : 'Cancelled'
            }
          />
        ),
      },
      {
        key: 'action',
        header: lang === 'ar' ? 'إجراء' : 'Action',
        align: 'end',
        render: (o) =>
          o.status === 'pending' && isAdmin ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setReviewOrder(o);
                setReviewNote(o.adminNote || '');
              }}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'مراجعة' : 'Review'}</span>
            </Button>
          ) : o.status === 'paid' && isAdmin ? (
            <Button size="sm" variant="outline" onClick={() => void handleRefund(o)}>
              {lang === 'ar' ? 'استرداد وسحب' : 'Refund & Revoke'}
            </Button>
          ) : o.receiptAssetId ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setReviewOrder(o);
                setReviewNote(o.adminNote || '');
              }}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'التفاصيل' : 'Details'}</span>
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
        render: (e) => (
          <span className="font-mono text-xs text-academy-subtle break-all">{e.orderId}</span>
        ),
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
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    {
      id: 'entitlements',
      label: lang === 'ar' ? 'الاستحقاقات' : 'Entitlements',
      icon: <KeyRound className="w-4 h-4" />,
    },
    {
      id: 'settings',
      label: lang === 'ar' ? 'إعدادات الدفع' : 'Payment Settings',
      icon: <Settings2 className="w-4 h-4" />,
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
      portalSubtitle={
        gatewayStatus?.onlineConfigured
          ? gatewayStatus.mode === 'live'
            ? lang === 'ar'
              ? 'بوابة الدفع الإلكتروني: مباشرة'
              : 'Online Payments: Live'
            : lang === 'ar'
            ? 'بوابة الدفع الإلكتروني: اختبار'
            : 'Online Payments: Test'
          : lang === 'ar'
          ? 'تحويل بنكي + بوابة جاهزة للربط'
          : 'Bank Transfer + Ready Gateway'
      }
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
              {lang === 'ar' ? 'المالية والمدفوعات والاشتراكات' : 'Finance & Payments Console'}
            </h1>
            <p className="text-xs sm:text-sm text-academy-subtle max-w-2xl">
              {lang === 'ar'
                ? 'مراجعة الحوالات والإيصالات، تفعيل الاشتراكات، وإدارة إعدادات الدفع الإلكتروني والتحويل البنكي بأمان.'
                : 'Verify payment transfers and receipts, manage entitlements, and configure online gateway and bank transfer settings.'}
            </p>
          </div>

          <Alert
            tone={gatewayStatus?.onlineConfigured ? 'success' : 'info'}
            title={
              gatewayStatus?.onlineConfigured
                ? lang === 'ar'
                  ? `بوابة الدفع الإلكتروني مفعّلة (${gatewayStatus.provider.toUpperCase()} — ${
                      gatewayStatus.mode === 'live' ? 'مباشر' : 'وضع اختبار'
                    })`
                  : `Online Gateway Active (${gatewayStatus.provider.toUpperCase()} — ${gatewayStatus.mode})`
                : lang === 'ar'
                ? 'بوابة الدفع الإلكتروني جاهزة للربط فور تزويدنا ببيانات حساب العميل'
                : 'Online payment gateway is ready to connect once client credentials are provided'
            }
          >
            {gatewayStatus?.onlineConfigured
              ? lang === 'ar'
                ? 'تُحتسب الأسعار وتُتحقق جلسات الدفع على الخادم قبل أي اعتماد. يمكنك أيضاً إبقاء التحويل البنكي متاحاً كخيار بديل.'
                : 'Totals and checkout sessions are verified server-side. Bank transfer can remain enabled as a fallback.'
              : lang === 'ar'
              ? 'أضف مفتاح STRIPE_SECRET_KEY في الإعدادات (Secrets) لتفعيل الدفع الفوري بالبطاقات، أو استقبل الحوالات البنكية/المحافظ المحلية الآن وراجعها من هنا.'
              : 'Add STRIPE_SECRET_KEY in Settings → Secrets to activate card checkout, or accept and verify bank/wallet transfers right here immediately.'}
          </Alert>

          <StatStrip
            items={[
              {
                label: lang === 'ar' ? 'إجمالي الإيرادات المعتمدة' : 'Approved Revenue',
                value: `$${paidRevenue.toFixed(2)}`,
                helper: lang === 'ar' ? 'الطلبات المدفوعة فقط' : 'Paid orders only',
                tone: 'navy',
              },
              {
                label: lang === 'ar' ? 'طلبات بانتظار المراجعة' : 'Pending Review',
                value: pendingOrdersCount,
                helper: `${orders.length} ${lang === 'ar' ? 'إجمالي الطلبات' : 'total orders'}`,
                tone: pendingOrdersCount > 0 ? 'gold' : 'navy',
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
                lang === 'ar' ? 'ابحث برقم الفاتورة أو الخطة أو المرجع…' : 'Search invoice, plan, or ref…'
              }
              searchText={(o) =>
                `${o.orderNumber} ${o.planName || o.planId} ${o.status} ${o.paymentRef || ''} ${o.buyerEmail || ''}`
              }
              filterLabel={lang === 'ar' ? 'الحالة' : 'Status'}
              filterOptions={[
                { value: 'pending', label: lang === 'ar' ? 'قيد المراجعة' : 'Pending' },
                { value: 'paid', label: lang === 'ar' ? 'مدفوع' : 'Paid' },
                { value: 'cancelled', label: lang === 'ar' ? 'ملغي' : 'Cancelled' },
                { value: 'refunded', label: lang === 'ar' ? 'مسترد' : 'Refunded' },
              ]}
              filterValue={(o) => o.status}
              mobileTitle={(o) => o.planName || o.planId}
              emptyMessage={lang === 'ar' ? 'لا توجد طلبات مسجلة بعد.' : 'No orders recorded yet.'}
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

          {/* Payment Settings Tab */}
          {tab === 'settings' && (
            <div className="grid lg:grid-cols-2 gap-5">
              {/* Online Gateway Card */}
              <Card className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-academy-emerald" />
                    <h2 className="text-sm font-semibold text-academy-navy">
                      {lang === 'ar' ? 'بوابة الدفع الإلكتروني' : 'Online Payment Gateway'}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusText
                      tone={gatewayStatus?.onlineConfigured ? 'success' : 'warning'}
                      label={
                        gatewayStatus?.onlineConfigured
                          ? gatewayStatus.mode === 'live'
                            ? lang === 'ar'
                              ? 'مفعّل (مباشر)'
                              : 'Live'
                            : lang === 'ar'
                            ? 'مفعّل (اختبار)'
                            : 'Test Mode'
                          : lang === 'ar'
                          ? 'بانتظار المفتاح'
                          : 'Not linked yet'
                      }
                    />
                    <button
                      type="button"
                      onClick={() => void refreshGatewayStatus()}
                      disabled={checkingGateway}
                      aria-label={lang === 'ar' ? 'تحديث حالة البوابة' : 'Refresh gateway status'}
                      className="p-1 rounded-md text-academy-subtle hover:text-academy-navy hover:bg-academy-border/40 transition-colors disabled:opacity-50"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 ${checkingGateway ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-academy-subtle leading-relaxed">
                  {lang === 'ar'
                    ? 'تُحفظ مفاتيح الدفع السرية (مثل STRIPE_SECRET_KEY و STRIPE_WEBHOOK_SECRET) على الخادم فقط ضمن الإعدادات (Secrets) ولا تظهر في المتصفح أبداً.'
                    : 'Secret gateway keys (STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET) live exclusively in server Secrets and are never exposed to the browser.'}
                </p>

                <Switch
                  checked={settings.onlineEnabled}
                  onChange={(next) => setSettings((prev) => ({ ...prev, onlineEnabled: next }))}
                  label={
                    lang === 'ar'
                      ? 'إظهار خيار الدفع الإلكتروني في نافذة الاشتراك'
                      : 'Show Online Payment option at checkout'
                  }
                />

                <Select
                  label={lang === 'ar' ? 'البوابة المعتمدة / المخططة للعميل' : 'Target Client Gateway'}
                  value={settings.onlineGatewayLabel || 'tbd'}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      onlineGatewayLabel: e.target.value as PaymentSettings['onlineGatewayLabel'],
                    }))
                  }
                >
                  <option value="tbd">
                    {lang === 'ar' ? 'لم يُحدد حساب العميل بعد' : 'Not decided yet'}
                  </option>
                  <option value="stripe">Stripe (Ready Adapter)</option>
                  <option value="moyasar">Moyasar (Saudi / Gulf — Pluggable)</option>
                  <option value="tap">Tap Payments (MENA — Pluggable)</option>
                  <option value="paypal">PayPal (Global — Pluggable)</option>
                </Select>

                <Switch
                  checked={settings.sandboxFallbackEnabled}
                  onChange={(next) =>
                    setSettings((prev) => ({ ...prev, sandboxFallbackEnabled: next }))
                  }
                  label={
                    lang === 'ar'
                      ? 'السماح بخيار الطلب التجريبي (Sandbox) للاختبار'
                      : 'Allow Sandbox Test Checkout for evaluation'
                  }
                />
              </Card>

              {/* Bank / Wallet Transfer Card */}
              <Card className="space-y-4">
                <h2 className="text-sm font-semibold text-academy-navy">
                  {lang === 'ar'
                    ? 'بيانات التحويل البنكي والمحافظ المحلية'
                    : 'Bank Transfer & Local Wallet Details'}
                </h2>

                <Switch
                  checked={settings.bankTransferEnabled}
                  onChange={(next) =>
                    setSettings((prev) => ({ ...prev, bankTransferEnabled: next }))
                  }
                  label={
                    lang === 'ar'
                      ? 'تفعيل الدفع عبر التحويل البنكي / المحفظة المحلية'
                      : 'Enable Bank / Local Wallet Transfer'
                  }
                />

                <Input
                  label={lang === 'ar' ? 'اسم البنك' : 'Bank Name'}
                  value={settings.bankName || ''}
                  onChange={(e) => setSettings((prev) => ({ ...prev, bankName: e.target.value }))}
                  placeholder={lang === 'ar' ? 'مثال: مصرف الراجحي' : 'e.g. Al Rajhi Bank'}
                />

                <Input
                  label={lang === 'ar' ? 'اسم صاحب الحساب / المستفيد' : 'Account Holder Name'}
                  value={settings.accountHolder || ''}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, accountHolder: e.target.value }))
                  }
                  placeholder={lang === 'ar' ? 'مثال: أكاديمية Arabic Best Class' : 'e.g. Arabic Best Class Academy'}
                />

                <Input
                  label={lang === 'ar' ? 'رقم الحساب أو الآيبان (IBAN)' : 'Account Number / IBAN'}
                  value={settings.ibanOrAccount || ''}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, ibanOrAccount: e.target.value }))
                  }
                  placeholder="SA00 0000 0000 0000 0000 0000"
                  className="font-mono"
                />

                <Textarea
                  label={
                    lang === 'ar'
                      ? 'ملاحظات إضافية أو محافظ محلية (STC Pay / Vodafone Cash / إلخ)'
                      : 'Extra notes or local wallets (STC Pay, Vodafone Cash, etc.)'
                  }
                  value={settings.walletNote || ''}
                  onChange={(e) => setSettings((prev) => ({ ...prev, walletNote: e.target.value }))}
                  rows={2}
                />

                {isAdmin && (
                  <div className="pt-2 flex justify-end">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={savingSettings}
                      onClick={() => void handleSaveSettings()}
                    >
                      {savingSettings
                        ? lang === 'ar'
                          ? 'جارٍ الحفظ…'
                          : 'Saving…'
                        : lang === 'ar'
                        ? 'حفظ إعدادات الدفع'
                        : 'Save Payment Settings'}
                    </Button>
                  </div>
                )}
              </Card>
            </div>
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

      {/* Order Review Modal */}
      <Modal
        open={reviewOrder !== null}
        onClose={() => {
          if (!reviewBusy) setReviewOrder(null);
        }}
        title={
          reviewOrder
            ? `${lang === 'ar' ? 'مراجعة الطلب' : 'Review Order'} ${reviewOrder.orderNumber}`
            : ''
        }
      >
        {reviewOrder && (
          <div className="space-y-4">
            <div className="rounded-xl border border-academy-border bg-academy-canvas/60 p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-academy-subtle">{lang === 'ar' ? 'الباقة:' : 'Plan:'}</span>
                <span className="font-semibold text-academy-navy">
                  {reviewOrder.planName || reviewOrder.planId}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-academy-subtle">
                  {lang === 'ar' ? 'طريقة الدفع:' : 'Method:'}
                </span>
                <span className="text-academy-ink">{paymentMethodLabel(reviewOrder, lang)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-academy-subtle">
                  {lang === 'ar' ? 'الإجمالي:' : 'Total:'}
                </span>
                <span className="font-mono font-bold text-academy-emerald">
                  ${reviewOrder.totalUsd.toFixed(2)} {reviewOrder.currency}
                </span>
              </div>
              {reviewOrder.buyerEmail && (
                <div className="flex justify-between gap-2">
                  <span className="text-academy-subtle">
                    {lang === 'ar' ? 'البريد:' : 'Buyer:'}
                  </span>
                  <span className="font-mono text-academy-navy">{reviewOrder.buyerEmail}</span>
                </div>
              )}
              {reviewOrder.paymentRef && (
                <div className="flex justify-between gap-2">
                  <span className="text-academy-subtle">
                    {lang === 'ar' ? 'رقم المرجع / الحوالة:' : 'Reference:'}
                  </span>
                  <span className="font-mono font-semibold text-academy-navy">
                    {reviewOrder.paymentRef}
                  </span>
                </div>
              )}
            </div>

            {reviewOrder.receiptAssetId && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-academy-navy">
                  {lang === 'ar' ? 'إيصال الدفع المرفق:' : 'Attached Payment Receipt:'}
                </div>
                <AttachmentPreview
                  assetId={reviewOrder.receiptAssetId}
                  name={reviewOrder.receiptName}
                  mimeType={reviewOrder.receiptMime}
                />
              </div>
            )}

            {reviewOrder.status === 'pending' && isAdmin ? (
              <>
                <Textarea
                  label={
                    lang === 'ar'
                      ? 'ملاحظة الإدارة (اختياري — تُرسل للمتعلم بالبريد)'
                      : 'Admin Note (optional — emailed to buyer)'
                  }
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  rows={2}
                />
                <div className="pt-3 border-t border-academy-border flex flex-wrap justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={reviewBusy}
                    onClick={() => void handleDecision('rejected')}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'رفض الطلب' : 'Reject'}</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={reviewBusy}
                    onClick={() => void handleDecision('approved')}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {reviewBusy
                        ? lang === 'ar'
                          ? 'جارٍ الاعتماد…'
                          : 'Approving…'
                        : lang === 'ar'
                        ? 'اعتماد وتفعيل الاشتراك'
                        : 'Approve & Activate'}
                    </span>
                  </Button>
                </div>
              </>
            ) : (
              <div className="pt-2 border-t border-academy-border flex justify-end">
                <Button variant="outline" size="sm" onClick={() => setReviewOrder(null)}>
                  {lang === 'ar' ? 'إغلاق' : 'Close'}
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </PortalShell>
  );
}
