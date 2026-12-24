import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  CreditCard,
  FlaskConical,
  Landmark,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { useI18n } from '@/src/i18n/I18nContext';
import { auth } from '@/src/lib/firebase';
import { paymentProvider, type PaymentGatewayStatusResult } from '@/src/lib/adapters';
import {
  attachOrderPaymentDetails,
  createPendingOrder,
  DEFAULT_PAYMENT_SETTINGS,
  fetchPaymentSettings,
  notifyBankTransferSubmitted,
  runSandboxCheckout,
} from '@/src/services/academyService';
import { uploadPaymentReceipt } from '@/src/services/storageService';
import { couponCodes, type PaymentSettings, type Plan, type UserAccount } from '@/src/types/academy';
import { Button, Modal, useToast } from '@/src/components/ui/AcademyUI';
import { Alert, Input } from '@/src/components/ui/FormPrimitives';

type CheckoutMethodTab = 'online_card' | 'bank_transfer' | 'sandbox';

interface CheckoutModalProps {
  open: boolean;
  plan: Plan | null;
  account: UserAccount;
  studentUid?: string;
  onClose: () => void;
  onCompleted: () => Promise<void> | void;
}

export function CheckoutModal({
  open,
  plan,
  account,
  studentUid,
  onClose,
  onCompleted,
}: CheckoutModalProps) {
  const { lang, t } = useI18n();
  const { notify } = useToast();

  const [loadingConfig, setLoadingConfig] = useState(false);
  const [settings, setSettings] = useState<PaymentSettings>(DEFAULT_PAYMENT_SETTINGS);
  const [gatewayStatus, setGatewayStatus] = useState<PaymentGatewayStatusResult | null>(null);
  const [method, setMethod] = useState<CheckoutMethodTab>('online_card');

  const [couponInput, setCouponInput] = useState('');
  const [transferRef, setTransferRef] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoadingConfig(true);
    setTransferRef('');
    setReceiptFile(null);
    setUploadPct(null);

    const load = async () => {
      try {
        const [loadedSettings, token] = await Promise.all([
          fetchPaymentSettings(),
          auth.currentUser?.getIdToken().catch(() => null),
        ]);
        const gw = token
          ? await paymentProvider.getGatewayStatus(token).catch(() => null)
          : null;
        if (!active) return;
        setSettings(loadedSettings);
        setGatewayStatus(gw);

        if (loadedSettings.onlineEnabled && gw?.onlineConfigured) {
          setMethod('online_card');
        } else if (loadedSettings.onlineEnabled) {
          setMethod('online_card');
        } else if (loadedSettings.bankTransferEnabled) {
          setMethod('bank_transfer');
        } else if (loadedSettings.sandboxFallbackEnabled) {
          setMethod('sandbox');
        }
      } finally {
        if (active) setLoadingConfig(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [open]);

  const pricing = useMemo(() => {
    if (!plan) return { subtotal: 0, discount: 0, total: 0, appliedCode: '' };
    const clean = couponInput.trim().toUpperCase();
    const rate = clean && couponCodes[clean] ? couponCodes[clean] : 0;
    const subtotal = plan.priceUsd;
    const discount = Number((subtotal * rate).toFixed(2));
    const total = Number(Math.max(0, subtotal - discount).toFixed(2));
    return { subtotal, discount, total, appliedCode: rate > 0 ? clean : '' };
  }, [plan, couponInput]);

  const onlineLive = Boolean(settings.onlineEnabled && gatewayStatus?.onlineConfigured);

  const handleCopy = async (field: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      notify(lang === 'ar' ? 'تعذر النسخ التلقائي.' : 'Could not copy automatically.', 'warning');
    }
  };

  const handleOnlineCheckout = async () => {
    if (!plan || !auth.currentUser) return;
    setBusy(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const { orderId, orderNumber } = await createPendingOrder({
        buyerUid: account.uid,
        buyerEmail: auth.currentUser.email || account.email,
        buyerName: account.displayName,
        studentUid: studentUid || account.uid,
        plan,
        couponCode: couponInput,
        paymentMethod: 'online_card',
        provider: 'stripe',
      });

      const session = await paymentProvider.createOnlineCheckout({
        idToken: token,
        orderId,
        orderNumber,
        studentUid: studentUid || account.uid,
        planId: plan.id,
        couponCode: couponInput,
        lang,
      });

      if (!session.configured || !session.checkoutUrl) {
        notify(
          session.error ||
            (lang === 'ar'
              ? 'بوابة الدفع الإلكتروني غير مربوطة بعد. استخدم التحويل البنكي أو الوضع التجريبي.'
              : 'Online gateway is not configured yet. Please use bank transfer or sandbox mode.'),
          'warning'
        );
        return;
      }

      if (session.sessionId) {
        await attachOrderPaymentDetails(orderId, { paymentRef: session.sessionId });
      }

      window.location.assign(session.checkoutUrl);
    } catch (err) {
      notify(
        err instanceof Error
          ? err.message
          : lang === 'ar'
          ? 'تعذر بدء الدفع الإلكتروني.'
          : 'Could not start online checkout.',
        'error'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleBankTransfer = async () => {
    if (!plan) return;
    const cleanRef = transferRef.trim();
    if (!cleanRef && !receiptFile) {
      notify(
        lang === 'ar'
          ? 'يرجى إدخال رقم الحوالة أو إرفاق صورة الإيصال.'
          : 'Please enter the transfer reference or attach a receipt.',
        'warning'
      );
      return;
    }

    setBusy(true);
    try {
      const { orderId, orderNumber, totalUsd } = await createPendingOrder({
        buyerUid: account.uid,
        buyerEmail: auth.currentUser?.email || account.email,
        buyerName: account.displayName,
        studentUid: studentUid || account.uid,
        plan,
        couponCode: couponInput,
        paymentMethod: 'bank_transfer',
        provider: 'bank_transfer',
        paymentRef: cleanRef || undefined,
      });

      if (receiptFile) {
        const uploaded = await uploadPaymentReceipt(
          receiptFile,
          account.uid,
          orderId,
          lang,
          (pct) => setUploadPct(pct)
        );
        await attachOrderPaymentDetails(orderId, {
          paymentRef: cleanRef || undefined,
          receiptAssetId: uploaded.assetId,
          receiptName: uploaded.name,
          receiptMime: uploaded.mimeType,
        });
      }

      await notifyBankTransferSubmitted({
        buyerUid: account.uid,
        buyerName: account.displayName,
        plan,
        orderNumber,
        totalUsd,
        paymentRef: cleanRef || undefined,
      });

      setCouponInput('');
      setTransferRef('');
      setReceiptFile(null);
      setUploadPct(null);
      onClose();
      await onCompleted();
      notify(
        lang === 'ar'
          ? `تم إرسال طلب التحويل (${orderNumber}) بنجاح، وسيتم تفعيل الاشتراك فور مراجعة الإدارة المالية.`
          : `Transfer request (${orderNumber}) submitted! Access activates once finance verifies it.`,
        'success'
      );
    } catch (err) {
      notify(
        err instanceof Error
          ? err.message
          : lang === 'ar'
          ? 'تعذر إرسال طلب التحويل.'
          : 'Could not submit bank transfer.',
        'error'
      );
    } finally {
      setBusy(false);
      setUploadPct(null);
    }
  };

  const handleSandboxCheckout = async () => {
    if (!plan) return;
    setBusy(true);
    try {
      const res = await runSandboxCheckout({
        buyerUid: account.uid,
        buyerEmail: auth.currentUser?.email || account.email,
        buyerName: account.displayName,
        studentUid: studentUid || account.uid,
        plan,
        couponCode: couponInput,
      });
      setCouponInput('');
      onClose();
      await onCompleted();
      notify(
        lang === 'ar'
          ? `تم تأكيد الطلب التجريبي (${res.transactionRef}) وتفعيل الاشتراك للاختبار.`
          : `Sandbox payment confirmed (${res.transactionRef}). Access entitlement activated!`,
        'success'
      );
    } catch (err) {
      notify(
        err instanceof Error
          ? err.message
          : lang === 'ar'
          ? 'تعذر إكمال الطلب التجريبي.'
          : 'Sandbox checkout failed.',
        'error'
      );
    } finally {
      setBusy(false);
    }
  };

  const gatewayDisplayName =
    settings.onlineGatewayLabel && settings.onlineGatewayLabel !== 'tbd'
      ? settings.onlineGatewayLabel.toUpperCase()
      : gatewayStatus?.provider === 'stripe'
      ? 'Stripe'
      : lang === 'ar'
      ? 'بوابة البطاقات'
      : 'Card Gateway';

  return (
    <Modal
      open={open && plan !== null}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={lang === 'ar' ? 'إتمام الاشتراك والدفع' : 'Complete Subscription & Payment'}
    >
      {plan && (
        <div className="space-y-5">
          {/* Plan Summary */}
          <div className="rounded-xl border border-academy-border bg-academy-canvas/70 p-4 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-academy-navy">
                {lang === 'ar' ? plan.nameAr : plan.nameEn}
              </div>
              <div className="text-xs text-academy-subtle">
                {plan.billingType === 'monthly'
                  ? lang === 'ar'
                    ? 'اشتراك شهري'
                    : 'Monthly subscription'
                  : plan.billingType === 'annual'
                  ? lang === 'ar'
                    ? 'اشتراك سنوي'
                    : 'Annual subscription'
                  : lang === 'ar'
                  ? 'دفعة واحدة'
                  : 'One-time purchase'}
              </div>
            </div>
            <div className="text-end">
              {pricing.discount > 0 && (
                <div className="text-xs line-through text-academy-subtle font-mono">
                  ${pricing.subtotal.toFixed(2)}
                </div>
              )}
              <div className="text-2xl font-mono tabular-nums font-bold text-academy-emerald">
                ${pricing.total.toFixed(2)}
              </div>
              <div className="text-[11px] text-academy-subtle">{plan.currency || 'USD'}</div>
            </div>
          </div>

          {/* Coupon Input */}
          <Input
            label={lang === 'ar' ? 'كود خصم (اختياري)' : 'Coupon Code (optional)'}
            hint={
              pricing.appliedCode
                ? lang === 'ar'
                  ? `تم تطبيق خصم ${pricing.appliedCode} (-$${pricing.discount.toFixed(2)})`
                  : `Applied ${pricing.appliedCode} (-$${pricing.discount.toFixed(2)})`
                : 'WELCOME10 · FAMILY15'
            }
            type="text"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value)}
            placeholder="WELCOME10"
            className="font-mono uppercase"
          />

          {/* Method Tabs */}
          {loadingConfig ? (
            <div className="text-xs text-academy-subtle py-4 text-center">
              {lang === 'ar' ? 'جارٍ تحميل طرق الدفع المتاحة…' : 'Loading payment options…'}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {settings.onlineEnabled && (
                  <button
                    type="button"
                    onClick={() => setMethod('online_card')}
                    className={`rounded-xl border p-3 text-start transition-colors flex flex-col gap-1 ${
                      method === 'online_card'
                        ? 'border-academy-emerald bg-academy-emerald/5 text-academy-navy'
                        : 'border-academy-border hover:border-academy-border-strong text-academy-ink'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-academy-emerald" />
                    <span className="text-xs font-semibold">
                      {lang === 'ar' ? 'دفع إلكتروني' : 'Online Card'}
                    </span>
                    <span className="text-[10px] text-academy-subtle">
                      {onlineLive
                        ? gatewayStatus?.mode === 'live'
                          ? lang === 'ar'
                            ? 'مباشر وآمن'
                            : 'Live & Secure'
                          : lang === 'ar'
                          ? 'وضع اختبار'
                          : 'Test Mode'
                        : lang === 'ar'
                        ? 'جاهز للربط'
                        : 'Ready to link'}
                    </span>
                  </button>
                )}

                {settings.bankTransferEnabled && (
                  <button
                    type="button"
                    onClick={() => setMethod('bank_transfer')}
                    className={`rounded-xl border p-3 text-start transition-colors flex flex-col gap-1 ${
                      method === 'bank_transfer'
                        ? 'border-academy-emerald bg-academy-emerald/5 text-academy-navy'
                        : 'border-academy-border hover:border-academy-border-strong text-academy-ink'
                    }`}
                  >
                    <Landmark className="w-4 h-4 text-academy-navy" />
                    <span className="text-xs font-semibold">
                      {lang === 'ar' ? 'تحويل بنكي / محفظة' : 'Bank / Wallet'}
                    </span>
                    <span className="text-[10px] text-academy-subtle">
                      {lang === 'ar' ? 'مراجعة الإدارة' : 'Manual verify'}
                    </span>
                  </button>
                )}

                {settings.sandboxFallbackEnabled && (
                  <button
                    type="button"
                    onClick={() => setMethod('sandbox')}
                    className={`rounded-xl border p-3 text-start transition-colors flex flex-col gap-1 ${
                      method === 'sandbox'
                        ? 'border-academy-emerald bg-academy-emerald/5 text-academy-navy'
                        : 'border-academy-border hover:border-academy-border-strong text-academy-ink'
                    }`}
                  >
                    <FlaskConical className="w-4 h-4 text-amber-600" />
                    <span className="text-xs font-semibold">
                      {lang === 'ar' ? 'طلب تجريبي' : 'Sandbox Test'}
                    </span>
                    <span className="text-[10px] text-academy-subtle">
                      {lang === 'ar' ? 'بدون خصم حقيقي' : 'No real charge'}
                    </span>
                  </button>
                )}
              </div>

              {/* Online Card Panel */}
              {method === 'online_card' && (
                <div className="space-y-3">
                  {onlineLive ? (
                    <Alert
                      tone="success"
                      title={
                        lang === 'ar'
                          ? `دفع إلكتروني مشفّر عبر ${gatewayDisplayName}`
                          : `Encrypted checkout via ${gatewayDisplayName}`
                      }
                    >
                      {lang === 'ar'
                        ? 'سيتم تحويلك إلى صفحة الدفع الرسمية الآمنة لإدخال بيانات البطاقة. لا يتم تخزين بيانات البطاقات داخل المنصة.'
                        : 'You will be redirected to the official hosted checkout page. Card details never touch our servers.'}
                    </Alert>
                  ) : (
                    <Alert
                      tone="info"
                      title={
                        lang === 'ar'
                          ? 'بوابة الدفع الإلكتروني جاهزة للربط'
                          : 'Online payment gateway ready to connect'
                      }
                    >
                      {lang === 'ar'
                        ? `تم تجهيز بنية الدفع الإلكتروني بالكامل (جاهزة لـ Stripe، ومصممة لتوصيل Moyasar أو Tap أو PayPal). بمجرد إضافة مفتاح حساب العميل من الإعدادات سيتفعّل الدفع بالبطاقات فوراً. حالياً يمكنك اختيار «تحويل بنكي / محفظة» أو «طلب تجريبي».`
                        : 'Online card checkout is wired and waiting for the client merchant credentials (Stripe adapter ready; pluggable for Moyasar, Tap, or PayPal). Use Bank / Wallet Transfer or Sandbox Test in the meantime.'}
                    </Alert>
                  )}

                  <div className="flex items-center gap-2 text-xs text-academy-subtle">
                    <ShieldCheck className="w-4 h-4 text-academy-emerald shrink-0" />
                    <span>
                      {lang === 'ar'
                        ? 'السعر النهائي يُحتسب ويُتحقق منه على الخادم قبل أي عملية دفع.'
                        : 'Final totals are calculated and verified server-side before charging.'}
                    </span>
                  </div>
                </div>
              )}

              {/* Bank / Wallet Transfer Panel */}
              {method === 'bank_transfer' && (
                <div className="space-y-4">
                  {settings.bankName || settings.ibanOrAccount || settings.walletNote ? (
                    <div className="rounded-xl border border-academy-border bg-white p-3.5 space-y-2 text-xs">
                      {settings.bankName && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-academy-subtle">
                            {lang === 'ar' ? 'البنك:' : 'Bank:'}
                          </span>
                          <span className="font-medium text-academy-navy">{settings.bankName}</span>
                        </div>
                      )}
                      {settings.accountHolder && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-academy-subtle">
                            {lang === 'ar' ? 'اسم المستفيد:' : 'Account Holder:'}
                          </span>
                          <span className="font-medium text-academy-navy">
                            {settings.accountHolder}
                          </span>
                        </div>
                      )}
                      {settings.ibanOrAccount && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-academy-subtle">
                            {lang === 'ar' ? 'رقم الحساب / IBAN:' : 'Account / IBAN:'}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopy('iban', settings.ibanOrAccount || '')}
                            className="inline-flex items-center gap-1.5 font-mono font-semibold text-academy-navy hover:text-academy-emerald"
                          >
                            <span>{settings.ibanOrAccount}</span>
                            {copiedField === 'iban' ? (
                              <Check className="w-3.5 h-3.5 text-academy-emerald" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      )}
                      {settings.walletNote && (
                        <div className="pt-2 border-t border-academy-border text-academy-ink leading-relaxed">
                          {settings.walletNote}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Alert tone="info">
                      {lang === 'ar'
                        ? 'لم تُضف بيانات الحساب البنكي بعد. يمكنك إدخال رقم الحوالة أو التواصل مع الإدارة من لوحة المالية لإضافة تفاصيل الحساب.'
                        : 'Bank details have not been added yet. Finance admins can configure them in the Finance Portal → Payment Settings.'}
                    </Alert>
                  )}

                  <Input
                    label={
                      lang === 'ar'
                        ? 'رقم الحوالة / المرجع البنكي'
                        : 'Transfer Reference / Receipt Number'
                    }
                    value={transferRef}
                    onChange={(e) => setTransferRef(e.target.value)}
                    placeholder={lang === 'ar' ? 'مثال: TRF-984210' : 'e.g. TRF-984210'}
                    className="font-mono"
                  />

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-academy-navy">
                      {lang === 'ar'
                        ? 'إرفاق صورة الإيصال أو PDF (اختياري)'
                        : 'Attach Receipt Image or PDF (optional)'}
                    </label>
                    <label className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-academy-border-strong bg-academy-canvas/50 px-3.5 py-2.5 cursor-pointer hover:border-academy-emerald transition-colors">
                      <span className="flex items-center gap-2 text-xs text-academy-ink truncate">
                        <Upload className="w-4 h-4 text-academy-emerald shrink-0" />
                        <span className="truncate">
                          {receiptFile
                            ? receiptFile.name
                            : lang === 'ar'
                            ? 'اختر صورة مضغوطة تلقائياً أو PDF (حتى 650 KB)'
                            : 'Choose image (auto-compressed) or PDF (up to 650 KB)'}
                        </span>
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          setReceiptFile(file);
                        }}
                      />
                      {receiptFile && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setReceiptFile(null);
                          }}
                          className="text-academy-subtle hover:text-academy-navy"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </label>
                    {uploadPct !== null && (
                      <div className="text-[11px] text-academy-emerald font-medium">
                        {lang === 'ar'
                          ? `جارٍ حفظ الإيصال بأمان... ${uploadPct}%`
                          : `Saving receipt securely… ${uploadPct}%`}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Sandbox Panel */}
              {method === 'sandbox' && (
                <Alert tone="warning" title={lang === 'ar' ? 'بيئة اختبار معزولة' : 'Sandbox Evaluation Mode'}>
                  {lang === 'ar'
                    ? 'لن يتم خصم أي مبلغ حقيقي. يُستخدم هذا الخيار فقط لتجربة دورة الاشتراك وتفعيل الحصص قبل ربط الحساب البنكي أو بوابة الدفع.'
                    : 'No real card or bank charge will occur. Use this mode only to evaluate subscription activation prior to connecting production billing.'}
                </Alert>
              )}
            </>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-academy-border flex items-center justify-end gap-2">
            <Button variant="outline" size="sm" disabled={busy} onClick={onClose}>
              {t.cancel}
            </Button>

            {method === 'online_card' && (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy || loadingConfig || !onlineLive}
                onClick={() => void handleOnlineCheckout()}
              >
                {busy
                  ? lang === 'ar'
                    ? 'جارٍ التحويل…'
                    : 'Redirecting…'
                  : onlineLive
                  ? lang === 'ar'
                    ? `الدفع الآن ($${pricing.total.toFixed(2)})`
                    : `Pay Now ($${pricing.total.toFixed(2)})`
                  : lang === 'ar'
                  ? 'بانتظار ربط حساب العميل'
                  : 'Awaiting Gateway Keys'}
              </Button>
            )}

            {method === 'bank_transfer' && (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy || loadingConfig}
                onClick={() => void handleBankTransfer()}
              >
                {busy
                  ? lang === 'ar'
                    ? 'جارٍ الإرسال…'
                    : 'Submitting…'
                  : lang === 'ar'
                  ? 'إرسال طلب التحويل'
                  : 'Submit Transfer Request'}
              </Button>
            )}

            {method === 'sandbox' && (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy || loadingConfig}
                onClick={() => void handleSandboxCheckout()}
              >
                {busy
                  ? lang === 'ar'
                    ? 'جارٍ التأكيد…'
                    : 'Verifying…'
                  : lang === 'ar'
                  ? 'تأكيد الطلب التجريبي'
                  : 'Confirm Sandbox Order'}
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
