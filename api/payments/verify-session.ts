import type { IncomingMessage, ServerResponse } from 'node:http';
import { z } from 'zod';
import { verifyStripeCheckoutSession } from '../../server/paymentGateway.js';
import { readJsonBody, sendJson, verifyCaller } from '../_auth.js';

const verifySessionSchema = z.object({
  orderId: z.string().regex(/^[a-zA-Z0-9_-]{4,128}$/),
  sessionId: z.string().min(6).max(200),
});

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const decoded = await verifyCaller(req);
  if (!decoded) {
    sendJson(res, 401, { error: 'Authentication required.' });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON payload.' });
    return;
  }

  const parsed = verifySessionSchema.safeParse(body);
  if (!parsed.success) {
    sendJson(res, 400, { error: 'Invalid verification payload.' });
    return;
  }

  const result = await verifyStripeCheckoutSession({
    sessionId: parsed.data.sessionId,
    orderId: parsed.data.orderId,
    buyerUid: decoded.uid,
  });
  sendJson(res, 200, result);
}
