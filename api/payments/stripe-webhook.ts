import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  getStripeWebhookSecret,
  verifyStripeWebhookSignature,
} from '../../server/paymentGateway.js';
import { getHeader, readRawBody, sendJson } from '../_auth.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { received: false, error: 'Method not allowed.' });
    return;
  }

  const webhookSecret = getStripeWebhookSecret();
  if (!webhookSecret) {
    sendJson(res, 503, { received: false, error: 'Webhook secret not configured.' });
    return;
  }

  let rawBody: Buffer;
  try {
    rawBody = await readRawBody(req, 256 * 1024);
  } catch {
    sendJson(res, 400, { received: false, error: 'Invalid request body.' });
    return;
  }

  const sig = getHeader(req, 'stripe-signature');
  const valid = verifyStripeWebhookSignature(rawBody, sig, webhookSecret);
  if (!valid) {
    sendJson(res, 400, { received: false, error: 'Invalid webhook signature.' });
    return;
  }

  try {
    const event = JSON.parse(rawBody.toString('utf8')) as { type?: string; id?: string };
    console.log(`Verified Stripe webhook event: ${event.type || 'unknown'} (${event.id || 'n/a'})`);
  } catch {
    sendJson(res, 400, { received: false, error: 'Invalid JSON payload.' });
    return;
  }

  sendJson(res, 200, { received: true });
}
