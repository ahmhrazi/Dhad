import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { z } from 'zod';
import { renderEmailTemplate } from './server/emailTemplates.ts';
import {
  computeAuthoritativePricing,
  createStripeCheckoutSession,
  getPaymentGatewayStatus,
  getStripeWebhookSecret,
  resolveSafeAppOrigin,
  verifyStripeCheckoutSession,
  verifyStripeWebhookSignature,
} from './server/paymentGateway.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const BOOTSTRAPPED_ADMIN_EMAIL = 'abumahdi.harazi@gmail.com';
const DEFAULT_FROM_ADDRESS = 'Dhad Academy <onboarding@resend.dev>';

function loadFirebaseProjectId(): string | null {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
      projectId?: string;
    };
    const pid = raw.projectId?.trim() || '';
    if (!pid || pid === 'remixed-project-id' || pid === 'DEFAULT_GHP_PROJECT') {
      return null;
    }
    return pid;
  } catch {
    return null;
  }
}

const projectId = loadFirebaseProjectId();
const firebaseApp = projectId
  ? getApps().length > 0
    ? getApp()
    : initializeApp({ projectId })
  : null;

const sendEmailSchema = z.object({
  template: z.enum([
    'welcome',
    'booking_confirmed',
    'assignment_graded',
    'receipt',
    'role_request_received',
    'role_request_status',
    'payment_status',
    'test',
  ]),
  lang: z.enum(['ar', 'en']).default('ar'),
  recipientEmail: z.string().email().max(160).optional(),
  recipientName: z.string().max(120).optional(),
  lessonTitle: z.string().max(160).optional(),
  teacherName: z.string().max(120).optional(),
  startAtIso: z.string().max(40).optional(),
  roomUrl: z.string().max(400).optional(),
  planName: z.string().max(120).optional(),
  orderNumber: z.string().max(40).optional(),
  totalUsd: z.number().min(0).max(100000).optional(),
  paymentMethod: z.enum(['online_card', 'bank_transfer', 'sandbox']).optional(),
  paymentRef: z.string().max(120).optional(),
  assignmentTitle: z.string().max(160).optional(),
  grade: z.number().min(0).max(100).optional(),
  requestedRoleLabel: z.string().max(80).optional(),
  decision: z.enum(['approved', 'rejected']).optional(),
  adminNote: z.string().max(400).optional(),
});

const createCheckoutSchema = z.object({
  orderId: z.string().regex(/^[a-zA-Z0-9_-]{4,128}$/),
  orderNumber: z.string().min(1).max(40),
  studentUid: z.string().regex(/^[a-zA-Z0-9_-]{4,128}$/),
  planId: z.string().regex(/^[a-zA-Z0-9_-]{2,128}$/),
  couponCode: z.string().max(40).optional(),
  lang: z.enum(['ar', 'en']).default('ar'),
});

const verifySessionSchema = z.object({
  orderId: z.string().regex(/^[a-zA-Z0-9_-]{4,128}$/),
  sessionId: z.string().min(6).max(200),
});

const rateLimitWindowMs = 60_000;
const maxEmailsPerWindow = 10;
const sendBuckets = new Map<string, number[]>();

function isRateLimited(uid: string): boolean {
  const now = Date.now();
  const recent = (sendBuckets.get(uid) || []).filter((ts) => now - ts < rateLimitWindowMs);
  if (recent.length >= maxEmailsPerWindow) {
    sendBuckets.set(uid, recent);
    return true;
  }
  recent.push(now);
  sendBuckets.set(uid, recent);
  return false;
}

async function verifyCaller(req: express.Request): Promise<DecodedIdToken | null> {
  if (!firebaseApp) return null;
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;
  try {
    return await getAuth(firebaseApp).verifyIdToken(token);
  } catch {
    return null;
  }
}

function getEmailConfig(): { apiKey: string; fromAddress: string } {
  return {
    apiKey: (process.env.RESEND_API_KEY || '').trim(),
    fromAddress: (process.env.EMAIL_FROM || '').trim() || DEFAULT_FROM_ADDRESS,
  };
}

function isBootstrappedAdmin(decoded: DecodedIdToken): boolean {
  return (
    decoded.email_verified === true &&
    decoded.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  );
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Raw body parser strictly for Stripe webhook HMAC signature verification
  app.post(
    '/api/payments/stripe-webhook',
    express.raw({ type: 'application/json', limit: '256kb' }),
    (req, res) => {
      const webhookSecret = getStripeWebhookSecret();
      if (!webhookSecret) {
        res.status(503).json({ received: false, error: 'Webhook secret not configured.' });
        return;
      }
      const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');
      const sig = req.headers['stripe-signature'];
      const valid = verifyStripeWebhookSignature(
        rawBody,
        typeof sig === 'string' ? sig : undefined,
        webhookSecret
      );
      if (!valid) {
        res.status(400).json({ received: false, error: 'Invalid webhook signature.' });
        return;
      }
      try {
        const event = JSON.parse(rawBody.toString('utf8')) as { type?: string; id?: string };
        console.log(`Verified Stripe webhook event: ${event.type || 'unknown'} (${event.id || 'n/a'})`);
      } catch {
        res.status(400).json({ received: false, error: 'Invalid JSON payload.' });
        return;
      }
      res.json({ received: true });
    }
  );

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/payments/status', async (req, res) => {
    const decoded = await verifyCaller(req);
    if (!decoded) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    res.json(getPaymentGatewayStatus());
  });

  app.post('/api/payments/create-checkout', async (req, res) => {
    const decoded = await verifyCaller(req);
    if (!decoded || !decoded.email) {
      res.status(401).json({ error: 'Verified sign-in required.' });
      return;
    }
    if (decoded.email_verified !== true) {
      res.status(403).json({ error: 'Email verification required.' });
      return;
    }
    if (isRateLimited(`pay_${decoded.uid}`)) {
      res.status(429).json({ error: 'Too many checkout requests. Please wait a minute.' });
      return;
    }

    const parsed = createCheckoutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid checkout payload.' });
      return;
    }

    const pricing = computeAuthoritativePricing(parsed.data.planId, parsed.data.couponCode);
    if (!pricing) {
      res.status(400).json({ error: 'Unknown academy plan selected.' });
      return;
    }

    const origin = resolveSafeAppOrigin(req.get('host'), req.protocol);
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
      res.json({
        configured: false,
        provider: 'not_configured',
        mode: 'unconfigured',
        authoritativeTotalUsd: pricing.totalUsd,
      });
      return;
    }

    if (session.error || !session.checkoutUrl) {
      res.status(502).json({
        configured: true,
        provider: session.provider,
        mode: session.mode,
        error: session.error || 'Could not initialize payment session.',
      });
      return;
    }

    res.json({
      configured: true,
      provider: session.provider,
      mode: session.mode,
      sessionId: session.sessionId,
      checkoutUrl: session.checkoutUrl,
      authoritativeTotalUsd: pricing.totalUsd,
    });
  });

  app.post('/api/payments/verify-session', async (req, res) => {
    const decoded = await verifyCaller(req);
    if (!decoded) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const parsed = verifySessionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid verification payload.' });
      return;
    }
    const result = await verifyStripeCheckoutSession({
      sessionId: parsed.data.sessionId,
      orderId: parsed.data.orderId,
      buyerUid: decoded.uid,
    });
    res.json(result);
  });

  app.get('/api/email/status', async (req, res) => {
    const decoded = await verifyCaller(req);
    if (!decoded) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isBootstrappedAdmin(decoded)) {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const { apiKey, fromAddress } = getEmailConfig();
    res.json({
      configured: Boolean(apiKey),
      provider: apiKey ? 'resend' : 'not_configured',
      fromAddress,
      usingTestingSender: fromAddress.includes('onboarding@resend.dev'),
    });
  });

  app.post('/api/email/send', async (req, res) => {
    const decoded = await verifyCaller(req);
    if (!decoded || !decoded.email) {
      res.status(401).json({ error: 'Verified sign-in required.' });
      return;
    }
    if (decoded.email_verified !== true) {
      res.status(403).json({ error: 'Email verification required.' });
      return;
    }

    const parsed = sendEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid email request payload.' });
      return;
    }

    const data = parsed.data;
    const callerIsAdmin = isBootstrappedAdmin(decoded);
    const adminTemplates = ['test', 'role_request_status', 'payment_status'];

    if (adminTemplates.includes(data.template) && !callerIsAdmin) {
      res.status(403).json({ error: 'Only the academy admin can send this email template.' });
      return;
    }

    if (isRateLimited(decoded.uid)) {
      res.status(429).json({ error: 'Too many email requests. Please wait a minute.' });
      return;
    }

    // Prevent open-relay abuse: standard users can only email their own verified address.
    const toEmail =
      callerIsAdmin &&
      (adminTemplates.includes(data.template) || data.template === 'receipt') &&
      data.recipientEmail
        ? data.recipientEmail.trim()
        : decoded.email.trim();

    const { apiKey, fromAddress } = getEmailConfig();
    if (!apiKey) {
      res.json({
        sent: false,
        queued: true,
        provider: 'sandbox_adapter',
        ref: `SBX-MAIL-${data.template.toUpperCase()}-${Date.now().toString().slice(-5)}`,
        reason: 'RESEND_API_KEY not configured on server',
      });
      return;
    }

    const appUrl = (process.env.APP_URL || '').trim() || undefined;
    const rendered = renderEmailTemplate({
      ...data,
      appUrl,
    });

    try {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [toEmail],
          subject: rendered.subject,
          html: rendered.html,
          text: rendered.text,
          reply_to: BOOTSTRAPPED_ADMIN_EMAIL,
        }),
      });

      const resendBody = (await resendRes.json().catch(() => ({}))) as {
        id?: string;
        message?: string;
        name?: string;
      };

      if (!resendRes.ok) {
        res.status(502).json({
          sent: false,
          provider: 'resend',
          error: resendBody.message || 'Email provider rejected the request.',
        });
        return;
      }

      res.json({
        sent: true,
        queued: false,
        provider: 'resend',
        ref: resendBody.id || `RND-${Date.now().toString().slice(-6)}`,
      });
    } catch {
      res.status(502).json({
        sent: false,
        provider: 'resend',
        error: 'Could not reach the email provider.',
      });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: { ignored: ['**/*'] },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Dhad Academy server running on http://localhost:${PORT}`);
  });
}

void startServer();
