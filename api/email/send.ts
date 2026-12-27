import type { IncomingMessage, ServerResponse } from 'node:http';
import { z } from 'zod';
import { renderEmailTemplate } from '../../server/emailTemplates.js';
import { resolveSafeAppOrigin } from '../../server/paymentGateway.js';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  getEmailConfig,
  isBootstrappedAdmin,
  readJsonBody,
  resolveRequestOrigin,
  sendJson,
  verifyCaller,
} from '../_auth.js';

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

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON payload.' });
    return;
  }

  const parsed = sendEmailSchema.safeParse(body);
  if (!parsed.success) {
    sendJson(res, 400, { error: 'Invalid email request payload.' });
    return;
  }

  const data = parsed.data;
  const callerIsAdmin = isBootstrappedAdmin(decoded);
  const adminTemplates = ['test', 'role_request_status', 'payment_status'];

  if (adminTemplates.includes(data.template) && !callerIsAdmin) {
    sendJson(res, 403, { error: 'Only the academy admin can send this email template.' });
    return;
  }

  if (isRateLimited(decoded.uid)) {
    sendJson(res, 429, { error: 'Too many email requests. Please wait a minute.' });
    return;
  }

  const toEmail =
    callerIsAdmin &&
    (adminTemplates.includes(data.template) || data.template === 'receipt') &&
    data.recipientEmail
      ? data.recipientEmail.trim()
      : decoded.email.trim();

  const { apiKey, fromAddress } = getEmailConfig();
  if (!apiKey) {
    sendJson(res, 200, {
      sent: false,
      queued: true,
      provider: 'sandbox_adapter',
      ref: `SBX-MAIL-${data.template.toUpperCase()}-${Date.now().toString().slice(-5)}`,
      reason: 'RESEND_API_KEY not configured on server',
    });
    return;
  }

  const { host, protocol } = resolveRequestOrigin(req);
  const appUrl = (process.env.APP_URL || '').trim() || resolveSafeAppOrigin(host, protocol);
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
    };

    if (!resendRes.ok) {
      sendJson(res, 502, {
        sent: false,
        provider: 'resend',
        error: resendBody.message || 'Email provider rejected the request.',
      });
      return;
    }

    sendJson(res, 200, {
      sent: true,
      queued: false,
      provider: 'resend',
      ref: resendBody.id || `RND-${Date.now().toString().slice(-6)}`,
    });
  } catch {
    sendJson(res, 502, {
      sent: false,
      provider: 'resend',
      error: 'Could not reach the email provider.',
    });
  }
}
