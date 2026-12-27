import type { IncomingMessage, ServerResponse } from 'node:http';
import { z } from 'zod';
import {
  computeAuthoritativePricing,
  createStripeCheckoutSession,
  resolveSafeAppOrigin,
} from '../../server/paymentGateway.js';
import { readJsonBody, resolveRequestOrigin, sendJson, verifyCaller } from '../_auth.js';

const createCheckoutSchema = z.object({
  orderId: z.string().regex(/^[a-zA-Z0-9_-]{4,128}$/),
  orderNumber: z.string().min(1).max(40),
  studentUid: z.string().regex(/^[a-zA-Z0-9_-]{4,128}$/),
  planId: z.string().regex(/^[a-zA-Z0-9_-]{2,128}$/),
  couponCode: z.string().max(40).optional(),
  lang: z.enum(['ar', 'en']).default('ar'),
});

const rateLimitWindowMs = 60_000;
const maxPerWindow = 10;
const payBuckets = new Map<string, number[]>();

function isRateLimited(uid: string): boolean {
  const now = Date.now();
  const recent = (payBuckets.get(uid) || []).filter((ts) => now - ts < rateLimitWindowMs);
  if (recent.length >= maxPerWindow) {
    payBuckets.set(uid, recent);
    return true;
  }
  recent.push(now);
  payBuckets.set(uid, recent);
  return false;
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const decoded = await verifyCaller(req);
  if (!decoded || !decoded.email) {
    sendJson(res, 401, { error: 'Verified sign-in required.' });
    return;
  }
  if (decoded.email_verified !== true) {
    sendJson(res, 403, { error: 'Email verification required.' });
    return;
  }
  if (isRateLimited(decoded.uid)) {
    sendJson(res, 429, { error: 'Too many checkout requests. Please wait a minute.' });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON payload.' });
    return;
  }

  const parsed = createCheckoutSchema.safeParse(body);
  if (!parsed.success) {
    sendJson(res, 400, { error: 'Invalid checkout payload.' });
    return;
  }

  const pricing = computeAuthoritativePricing(parsed.data.planId, parsed.data.couponCode);
  if (!pricing) {
    sendJson(res, 400, { error: 'Unknown academy plan selected.' });
    return;
  }

  const { host, protocol } = resolveRequestOrigin(req);
  const origin = resolveSafeAppOrigin(host, protocol);
  const successUrl = `${origin}/?payment=success&orderId=${encodeURIComponent(
    parsed.data.orderId
  )}&session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${origin}/?payment=cancelled&orderId=${encodeURIComponent(
    parsed.data.orderId
  )}`;

  const session = await createStripeCheckoutSession({
    orderId: parsed.data.orderId,
    orderNumber: parsed.data.orderNumber,
    buyerUid: decoded.uid,
    buyerEmail: decoded.email,
    studentUid: parsed.data.studentUid,
    planName: parsed.data.lang === 'ar' ? pricing.plan.nameAr : pricing.plan.nameEn,
    amountUsd: pricing.totalUsd,
    currency: pricing.plan.currency,
    successUrl,
    cancelUrl,
  });

  if (!session.configured) {
    sendJson(res, 200, {
      configured: false,
      provider: 'not_configured',
      mode: 'unconfigured',
      authoritativeTotalUsd: pricing.totalUsd,
    });
    return;
  }

  if (session.error || !session.checkoutUrl) {
    sendJson(res, 502, {
      configured: true,
      provider: session.provider,
      mode: session.mode,
      error: session.error || 'Could not initialize payment session.',
    });
    return;
  }

  sendJson(res, 200, {
    configured: true,
    provider: session.provider,
    mode: session.mode,
    sessionId: session.sessionId,
    checkoutUrl: session.checkoutUrl,
    authoritativeTotalUsd: pricing.totalUsd,
  });
}
