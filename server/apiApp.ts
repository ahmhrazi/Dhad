import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { renderEmailTemplate } from './emailTemplates.ts';
import {
  computeAuthoritativePricing,
  createStripeCheckoutSession,
  getPaymentGatewayStatus,
  getStripeWebhookSecret,
  resolveSafeAppOrigin,
  verifyStripeCheckoutSession,
  verifyStripeWebhookSignature,
} from './paymentGateway.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BOOTSTRAPPED_ADMIN_EMAIL = 'abumahdi.harazi@gmail.com';
const DEFAULT_FROM_ADDRESS = 'Arabic Best Class Academy <onboarding@resend.dev>';

function loadFirebaseProjectId(overrideProjectId?: string): string | null {
  const envProjectId = (process.env.FIREBASE_PROJECT_ID || overrideProjectId || '').trim();
  if (
    envProjectId &&
    envProjectId !== 'remixed-project-id' &&
    envProjectId !== 'DEFAULT_GHP_PROJECT'
  ) {
    return envProjectId;
  }

  const candidatePaths = [
    path.resolve(__dirname, '..', 'firebase-applet-config.json'),
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
  ];

  for (const configPath of candidatePaths) {
    try {
      if (!fs.existsSync(configPath)) continue;
      const raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
        projectId?: string;
      };
      const pid = raw.projectId?.trim() || '';
      if (!pid || pid === 'remixed-project-id' || pid === 'DEFAULT_GHP_PROJECT') {
        continue;
      }
      return pid;
    } catch {
      // Try next candidate path
    }
  }
  return null;
}

let cachedFirebaseApp: ReturnType<typeof initializeApp> | null = null;

function getFirebaseApp(overrideProjectId?: string): ReturnType<typeof initializeApp> | null {
  if (cachedFirebaseApp) return cachedFirebaseApp;
  const projectId = loadFirebaseProjectId(overrideProjectId);
  if (!projectId) return null;
  cachedFirebaseApp = getApps().length > 0 ? getApp() : initializeApp({ projectId });
  return cachedFirebaseApp;
}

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

const ttsSchema = z.object({
  text: z.string().trim().min(1).max(600),
  voice: z.enum(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']).default('Kore'),
});

// Dedicated v1beta client for Gemini 3.8 TTS models
const audioAi = process.env.GEMINI_API_KEY?.trim()
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY.trim(),
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const MAX_TTS_CACHE_ENTRIES = 300;
const ttsAudioCache = new Map<string, { audioBase64: string; mimeType: string }>();
let ttsQuotaCooldownUntil = 0;

function parseRetryDelayMs(message: string): number {
  const retryMatch = /retry in\s+(?:(\d+)h)?(?:(\d+)m)?(?:([\d.]+)s)?/i.exec(message);
  if (retryMatch) {
    const hours = Number(retryMatch[1] || 0);
    const minutes = Number(retryMatch[2] || 0);
    const seconds = Number(retryMatch[3] || 0);
    const totalMs = Math.ceil((hours * 3600 + minutes * 60 + seconds) * 1000);
    if (totalMs > 0) {
      return Math.min(Math.max(totalMs, 60_000), 24 * 3600_000);
    }
  }
  return /per day/i.test(message) ? 60 * 60_000 : 15 * 60_000;
}

function getCachedTts(key: string) {
  const hit = ttsAudioCache.get(key);
  if (!hit) return null;
  ttsAudioCache.delete(key);
  ttsAudioCache.set(key, hit);
  return hit;
}

function setCachedTts(key: string, value: { audioBase64: string; mimeType: string }) {
  if (ttsAudioCache.size >= MAX_TTS_CACHE_ENTRIES) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey !== undefined) {
      ttsAudioCache.delete(oldestKey);
    }
  }
  ttsAudioCache.set(key, value);
}

const rateLimitWindowMs = 60_000;
const maxEmailsPerWindow = 10;
const maxTtsPerWindow = 30;
const sendBuckets = new Map<string, number[]>();
const ttsBuckets = new Map<string, number[]>();

function isTtsRateLimited(ipKey: string): boolean {
  const now = Date.now();
  const recent = (ttsBuckets.get(ipKey) || []).filter((ts) => now - ts < rateLimitWindowMs);
  if (recent.length >= maxTtsPerWindow) {
    ttsBuckets.set(ipKey, recent);
    return true;
  }
  recent.push(now);
  ttsBuckets.set(ipKey, recent);
  return false;
}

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

async function verifyCaller(
  req: express.Request,
  overrideProjectId?: string
): Promise<DecodedIdToken | null> {
  const firebaseApp = getFirebaseApp(overrideProjectId);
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

export function createApiApp(options?: { projectId?: string }): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  const verify = (req: express.Request) => verifyCaller(req, options?.projectId);
  getFirebaseApp(options?.projectId);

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
      const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : typeof req.body === 'string'
        ? Buffer.from(req.body, 'utf8')
        : Buffer.from('');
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

  app.post('/api/tts', async (req, res) => {
    const parsed = ttsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid text-to-speech payload.' });
      return;
    }

    const { text, voice } = parsed.data;
    const cacheKey = `${voice}::${text}`;
    const cached = getCachedTts(cacheKey);
    if (cached) {
      res.json({
        audioBase64: cached.audioBase64,
        mimeType: cached.mimeType,
        cached: true,
        provider: 'gemini-3.8-flash-lite-tts',
      });
      return;
    }

    const now = Date.now();
    if (now < ttsQuotaCooldownUntil) {
      res.status(200).json({
        fallback: true,
        quotaExhausted: true,
        retryAfterMs: ttsQuotaCooldownUntil - now,
        provider: 'browser-fallback',
      });
      return;
    }

    if (!audioAi) {
      res.status(200).json({
        fallback: true,
        provider: 'browser-fallback',
      });
      return;
    }

    const ipKey = req.ip || 'anonymous';
    if (isTtsRateLimited(ipKey)) {
      res.status(200).json({
        fallback: true,
        retryAfterMs: 60_000,
        provider: 'browser-fallback',
      });
      return;
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style:
                  'Warm, clear, eloquent Modern Standard Arabic (Fusha) teacher. Pronounce every Arabic diacritic (tashkeel) accurately and naturally at a calm educational pace.',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'ar-SA',
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: 'No audio data returned by TTS model.',
          fallback: true,
        });
        return;
      }

      const mimeType = audio.mime_type || 'audio/wav';
      setCachedTts(cacheKey, { audioBase64: audio.data, mimeType });

      res.json({
        audioBase64: audio.data,
        mimeType,
        cached: false,
        provider: 'gemini-3.8-flash-lite-tts',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isQuota = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');
      if (isQuota) {
        const retryAfterMs = parseRetryDelayMs(msg);
        const alreadyCooling = Date.now() < ttsQuotaCooldownUntil;
        ttsQuotaCooldownUntil = Date.now() + retryAfterMs;
        if (!alreadyCooling) {
          console.info(
            `Gemini TTS quota reached; using browser Arabic speech fallback for ${Math.ceil(retryAfterMs / 60_000)}m.`
          );
        }
        res.status(200).json({
          fallback: true,
          quotaExhausted: true,
          retryAfterMs,
          provider: 'browser-fallback',
        });
        return;
      }
      console.warn('Gemini TTS error:', msg);
      res.status(200).json({
        fallback: true,
        retryAfterMs: 30_000,
        provider: 'browser-fallback',
      });
    }
  });

  app.get('/api/payments/status', async (req, res) => {
    const decoded = await verify(req);
    if (!decoded) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    res.json(getPaymentGatewayStatus());
  });

  app.post('/api/payments/create-checkout', async (req, res) => {
    const decoded = await verify(req);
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
    const decoded = await verify(req);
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
    const decoded = await verify(req);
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
    const decoded = await verify(req);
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

    const appUrl =
      (process.env.APP_URL || '').trim() ||
      resolveSafeAppOrigin(req.get('host'), req.protocol);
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

  return app;
}
