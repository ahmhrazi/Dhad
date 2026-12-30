import crypto from 'node:crypto';

export type OnlineGatewayProvider = 'stripe' | 'not_configured';

export interface ServerPlanPricing {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  priceUsd: number;
  currency: string;
  billingType: 'monthly' | 'annual' | 'one_time';
}

// Authoritative server-side price table so checkout totals can never be tampered with from the client.
export const SERVER_PLAN_CATALOG: Record<string, ServerPlanPricing> = {
  plan_self_paced: {
    id: 'plan_self_paced',
    code: 'SELF_PACED',
    nameEn: 'Self-Paced MSA',
    nameAr: 'التعلم الذاتي للفصحى',
    priceUsd: 29,
    currency: 'USD',
    billingType: 'monthly',
  },
  plan_guided: {
    id: 'plan_guided',
    code: 'GUIDED_PRO',
    nameEn: 'Guided Study Plan',
    nameAr: 'الخطة الموجهة',
    priceUsd: 59,
    currency: 'USD',
    billingType: 'monthly',
  },
  plan_private_live: {
    id: 'plan_private_live',
    code: 'PRIVATE_LIVE',
    nameEn: 'Private 1-to-1 Live',
    nameAr: 'الحصص الفردية المباشرة',
    priceUsd: 129,
    currency: 'USD',
    billingType: 'monthly',
  },
  plan_full_program: {
    id: 'plan_full_program',
    code: 'FULL_MSA_PROG',
    nameEn: 'Complete Level Purchase',
    nameAr: 'شراء مستوى كامل',
    priceUsd: 240,
    currency: 'USD',
    billingType: 'one_time',
  },
};

export const SERVER_COUPONS: Record<string, number> = {
  WELCOME10: 0.1,
  FAMILY15: 0.15,
};

export function computeAuthoritativePricing(
  planId: string,
  couponCode?: string
): {
  plan: ServerPlanPricing;
  subtotalUsd: number;
  discountUsd: number;
  totalUsd: number;
  appliedCoupon?: string;
} | null {
  const plan = SERVER_PLAN_CATALOG[planId];
  if (!plan) return null;
  const cleanCoupon = couponCode?.trim().toUpperCase() || '';
  const rate = cleanCoupon && SERVER_COUPONS[cleanCoupon] ? SERVER_COUPONS[cleanCoupon] : 0;
  const subtotalUsd = plan.priceUsd;
  const discountUsd = Number((subtotalUsd * rate).toFixed(2));
  const totalUsd = Number(Math.max(0, subtotalUsd - discountUsd).toFixed(2));
  return {
    plan,
    subtotalUsd,
    discountUsd,
    totalUsd,
    appliedCoupon: rate > 0 ? cleanCoupon : undefined,
  };
}

export interface PaymentGatewayStatus {
  onlineConfigured: boolean;
  provider: OnlineGatewayProvider;
  mode: 'live' | 'test' | 'unconfigured';
  webhookConfigured: boolean;
  supportedGateways: Array<{ id: string; label: string; status: 'ready_adapter' | 'pluggable' }>;
}

export function getStripeSecretKey(): string {
  return (process.env.STRIPE_SECRET_KEY || '').trim();
}

export function getStripeWebhookSecret(): string {
  return (process.env.STRIPE_WEBHOOK_SECRET || '').trim();
}

export function getPaymentGatewayStatus(): PaymentGatewayStatus {
  const key = getStripeSecretKey();
  const webhookSecret = getStripeWebhookSecret();
  const configured = key.length > 12;
  const mode: PaymentGatewayStatus['mode'] = !configured
    ? 'unconfigured'
    : key.startsWith('sk_live_') || key.startsWith('rk_live_')
    ? 'live'
    : 'test';

  return {
    onlineConfigured: configured,
    provider: configured ? 'stripe' : 'not_configured',
    mode,
    webhookConfigured: webhookSecret.length > 10,
    supportedGateways: [
      { id: 'stripe', label: 'Stripe', status: 'ready_adapter' },
      { id: 'moyasar', label: 'Moyasar (Saudi / Gulf)', status: 'pluggable' },
      { id: 'tap', label: 'Tap Payments (MENA)', status: 'pluggable' },
      { id: 'paypal', label: 'PayPal', status: 'pluggable' },
    ],
  };
}

export interface CreateCheckoutSessionInput {
  orderId: string;
  orderNumber: string;
  buyerUid: string;
  buyerEmail: string;
  studentUid: string;
  planName: string;
  amountUsd: number;
  currency: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CreateCheckoutSessionResult {
  configured: boolean;
  provider: OnlineGatewayProvider;
  mode: PaymentGatewayStatus['mode'];
  sessionId?: string;
  checkoutUrl?: string;
  error?: string;
}

export async function createStripeCheckoutSession(
  input: CreateCheckoutSessionInput
): Promise<CreateCheckoutSessionResult> {
  const secretKey = getStripeSecretKey();
  const status = getPaymentGatewayStatus();
  if (!secretKey) {
    return {
      configured: false,
      provider: 'not_configured',
      mode: 'unconfigured',
    };
  }

  const unitAmountCents = Math.round(input.amountUsd * 100);
  if (unitAmountCents < 50) {
    return {
      configured: true,
      provider: 'stripe',
      mode: status.mode,
      error: 'Minimum online payment amount is $0.50 USD.',
    };
  }

  const form = new URLSearchParams();
  form.set('mode', 'payment');
  form.set('success_url', input.successUrl);
  form.set('cancel_url', input.cancelUrl);
  form.set('customer_email', input.buyerEmail);
  form.set('client_reference_id', input.orderId);
  form.set('line_items[0][quantity]', '1');
  form.set('line_items[0][price_data][currency]', (input.currency || 'usd').toLowerCase());
  form.set('line_items[0][price_data][unit_amount]', String(unitAmountCents));
  form.set('line_items[0][price_data][product_data][name]', input.planName.slice(0, 120));
  form.set('line_items[0][price_data][product_data][description]', `Arabic Best Class Order ${input.orderNumber}`);
  form.set('metadata[orderId]', input.orderId);
  form.set('metadata[orderNumber]', input.orderNumber);
  form.set('metadata[buyerUid]', input.buyerUid);
  form.set('metadata[studentUid]', input.studentUid);

  try {
    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });
    const body = (await res.json().catch(() => ({}))) as {
      id?: string;
      url?: string;
      error?: { message?: string };
    };
    if (!res.ok || !body.id || !body.url) {
      return {
        configured: true,
        provider: 'stripe',
        mode: status.mode,
        error: body.error?.message || 'Payment provider rejected checkout session creation.',
      };
    }
    return {
      configured: true,
      provider: 'stripe',
      mode: status.mode,
      sessionId: body.id,
      checkoutUrl: body.url,
    };
  } catch {
    return {
      configured: true,
      provider: 'stripe',
      mode: status.mode,
      error: 'Could not reach payment provider.',
    };
  }
}

export interface VerifyStripeSessionResult {
  verified: boolean;
  provider: OnlineGatewayProvider;
  mode: PaymentGatewayStatus['mode'];
  paymentStatus?: string;
  paymentRef?: string;
  amountTotalUsd?: number;
  error?: string;
}

export async function verifyStripeCheckoutSession(params: {
  sessionId: string;
  orderId: string;
  buyerUid: string;
}): Promise<VerifyStripeSessionResult> {
  const secretKey = getStripeSecretKey();
  const status = getPaymentGatewayStatus();
  if (!secretKey) {
    return {
      verified: false,
      provider: 'not_configured',
      mode: 'unconfigured',
      error: 'Online payment gateway is not configured on the server.',
    };
  }

  try {
    const res = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(params.sessionId)}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
      }
    );
    const body = (await res.json().catch(() => ({}))) as {
      id?: string;
      payment_status?: string;
      payment_intent?: string;
      amount_total?: number;
      metadata?: Record<string, string>;
      error?: { message?: string };
    };
    if (!res.ok) {
      return {
        verified: false,
        provider: 'stripe',
        mode: status.mode,
        error: body.error?.message || 'Could not verify payment session.',
      };
    }

    const orderMatches = body.metadata?.orderId === params.orderId;
    const buyerMatches = body.metadata?.buyerUid === params.buyerUid;
    const isPaid = body.payment_status === 'paid';

    if (!orderMatches || !buyerMatches) {
      return {
        verified: false,
        provider: 'stripe',
        mode: status.mode,
        paymentStatus: body.payment_status,
        error: 'Session does not match this order or account.',
      };
    }

    return {
      verified: isPaid,
      provider: 'stripe',
      mode: status.mode,
      paymentStatus: body.payment_status,
      paymentRef: body.payment_intent || body.id,
      amountTotalUsd:
        typeof body.amount_total === 'number' ? Number((body.amount_total / 100).toFixed(2)) : undefined,
    };
  } catch {
    return {
      verified: false,
      provider: 'stripe',
      mode: status.mode,
      error: 'Could not reach payment provider for verification.',
    };
  }
}

export function verifyStripeWebhookSignature(
  rawBody: Buffer,
  signatureHeader: string | undefined,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret) return false;
  const parts = signatureHeader.split(',');
  const timestamp = parts.find((p) => p.startsWith('t='))?.slice(2);
  const signatures = parts.filter((p) => p.startsWith('v1=')).map((p) => p.slice(3));
  if (!timestamp || signatures.length === 0) return false;

  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum) || Math.abs(Math.floor(Date.now() / 1000) - tsNum) > 300) {
    return false;
  }

  const signedPayload = `${timestamp}.${rawBody.toString('utf8')}`;
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(signedPayload, 'utf8')
    .digest('hex');

  return signatures.some((sig) => {
    try {
      const a = Buffer.from(sig, 'hex');
      const b = Buffer.from(expected, 'hex');
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    } catch {
      return false;
    }
  });
}

export function resolveSafeAppOrigin(reqHost: string | undefined, protocol: string): string {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured.startsWith('https://') || configured.startsWith('http://')) {
    try {
      return new URL(configured).origin;
    } catch {
      // fall through
    }
  }
  const safeProtocol = protocol === 'https' ? 'https' : 'http';
  const cleanHost = (reqHost || 'localhost:3000').replace(/[^a-zA-Z0-9.:-]/g, '');
  return `${safeProtocol}://${cleanHost}`;
}
