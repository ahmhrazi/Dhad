import type { IncomingMessage, ServerResponse } from 'node:http';
import { getPaymentGatewayStatus } from '../../server/paymentGateway.js';
import { sendJson, verifyCaller } from '../_auth.js';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const decoded = await verifyCaller(req);
  if (!decoded) {
    sendJson(res, 401, { error: 'Authentication required.' });
    return;
  }

  sendJson(res, 200, getPaymentGatewayStatus());
}
