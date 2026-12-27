import type { IncomingMessage, ServerResponse } from 'node:http';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'abumahdi.harazi@gmail.com';
export const DEFAULT_FROM_ADDRESS = 'Dhad Academy <onboarding@resend.dev>';

const DEFAULT_FIREBASE_PROJECT_ID = 'theta-eon-427618-p6';

let cachedApp: ReturnType<typeof initializeApp> | null = null;

function getFirebaseApp(): ReturnType<typeof initializeApp> {
  if (cachedApp) return cachedApp;
  const envProjectId = (process.env.FIREBASE_PROJECT_ID || '').trim();
  const projectId =
    envProjectId &&
    envProjectId !== 'remixed-project-id' &&
    envProjectId !== 'DEFAULT_GHP_PROJECT'
      ? envProjectId
      : DEFAULT_FIREBASE_PROJECT_ID;
  cachedApp = getApps().length > 0 ? getApp() : initializeApp({ projectId });
  return cachedApp;
}

export async function verifyCaller(req: IncomingMessage): Promise<DecodedIdToken | null> {
  const rawAuth = req.headers.authorization;
  const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;
  try {
    return await getAuth(getFirebaseApp()).verifyIdToken(token);
  } catch {
    return null;
  }
}

export function isBootstrappedAdmin(decoded: DecodedIdToken): boolean {
  return (
    decoded.email_verified === true &&
    decoded.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
  );
}

export function getEmailConfig(): { apiKey: string; fromAddress: string } {
  return {
    apiKey: (process.env.RESEND_API_KEY || '').trim(),
    fromAddress: (process.env.EMAIL_FROM || '').trim() || DEFAULT_FROM_ADDRESS,
  };
}

export function getHeader(req: IncomingMessage, name: string): string | undefined {
  const value = req.headers[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value;
}

export function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export async function readRawBody(req: IncomingMessage, maxBytes = 256 * 1024): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('Payload too large');
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

export async function readJsonBody(
  req: IncomingMessage & { body?: unknown },
  maxBytes = 64 * 1024
): Promise<unknown> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body || '{}');
    }
    if (Buffer.isBuffer(req.body)) {
      return JSON.parse(req.body.toString('utf8') || '{}');
    }
    return req.body;
  }
  const raw = await readRawBody(req, maxBytes);
  const text = raw.toString('utf8').trim();
  if (!text) return {};
  return JSON.parse(text);
}

export function resolveRequestOrigin(req: IncomingMessage): { host: string | undefined; protocol: string } {
  const forwardedHost = getHeader(req, 'x-forwarded-host');
  const forwardedProto = getHeader(req, 'x-forwarded-proto');
  const host = (forwardedHost || getHeader(req, 'host') || '').split(',')[0]?.trim() || undefined;
  const protocol = (forwardedProto || 'https').split(',')[0]?.trim() || 'https';
  return { host, protocol };
}
