import type { IncomingMessage, ServerResponse } from 'node:http';
import { getEmailConfig, isBootstrappedAdmin, sendJson, verifyCaller } from '../_auth.js';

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
  if (!isBootstrappedAdmin(decoded)) {
    sendJson(res, 403, { error: 'Admin access required.' });
    return;
  }

  const { apiKey, fromAddress } = getEmailConfig();
  sendJson(res, 200, {
    configured: Boolean(apiKey),
    provider: apiKey ? 'resend' : 'not_configured',
    fromAddress,
    usingTestingSender: fromAddress.includes('onboarding@resend.dev'),
  });
}
