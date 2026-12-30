import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'abumahdi.harazi@gmail.com';
export const DEFAULT_FROM_ADDRESS = 'Arabic Best Class Academy <onboarding@resend.dev>';

const DEFAULT_FIREBASE_PROJECT_ID = 'theta-eon-427618-p6';
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

export interface VerifiedFirebaseToken {
  uid: string;
  email?: string;
  email_verified?: boolean;
  iss: string;
  aud: string;
  sub: string;
  exp: number;
  iat: number;
}

let cachedCerts: Record<string, string> = {};
let certsExpiresAtMs = 0;

function getFirebaseProjectId(): string {
  const envProjectId = (process.env.FIREBASE_PROJECT_ID || '').trim();
  if (
    envProjectId &&
    envProjectId !== 'remixed-project-id' &&
    envProjectId !== 'DEFAULT_GHP_PROJECT'
  ) {
    return envProjectId;
  }
  return DEFAULT_FIREBASE_PROJECT_ID;
}

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (certsExpiresAtMs > now && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }

  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error('Could not fetch Google public signing certificates.');
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  const certs = (await res.json()) as Record<string, string>;

  cachedCerts = certs;
  certsExpiresAtMs = now + Math.max(60, maxAgeSeconds) * 1000;
  return certs;
}

function decodeBase64UrlJson<T>(segment: string): T | null {
  try {
    const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + '='.repeat(padLength);
    return JSON.parse(Buffer.from(padded, 'base64').toString('utf8')) as T;
  } catch {
    return null;
  }
}

export async function verifyCaller(req: IncomingMessage): Promise<VerifiedFirebaseToken | null> {
  const rawAuth = req.headers.authorization;
  const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, signatureB64] = parts;
  if (!headerB64 || !payloadB64 || !signatureB64) return null;

  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerB64);
  const payload = decodeBase64UrlJson<Record<string, unknown>>(payloadB64);
  if (!header || !payload) return null;
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) return null;

  const projectId = getFirebaseProjectId();
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;
  const nowSec = Math.floor(Date.now() / 1000);
  const exp = typeof payload.exp === 'number' ? payload.exp : 0;
  const iat = typeof payload.iat === 'number' ? payload.iat : 0;
  const authTime = typeof payload.auth_time === 'number' ? payload.auth_time : iat;
  const sub = typeof payload.sub === 'string' ? payload.sub : '';

  if (
    payload.aud !== projectId ||
    payload.iss !== expectedIssuer ||
    !sub ||
    sub.length > 128 ||
    exp <= nowSec ||
    iat > nowSec + 60 ||
    authTime > nowSec + 60
  ) {
    return null;
  }

  try {
    const certs = await getGooglePublicCerts();
    const certPem = certs[header.kid];
    if (!certPem) return null;

    const normalizedSig = signatureB64.replace(/-/g, '+').replace(/_/g, '/');
    const sigPad = (4 - (normalizedSig.length % 4)) % 4;
    const signature = Buffer.from(normalizedSig + '='.repeat(sigPad), 'base64');

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();

    if (!verifier.verify(certPem, signature)) return null;

    return {
      uid: sub,
      email: typeof payload.email === 'string' ? payload.email : undefined,
      email_verified: payload.email_verified === true,
      iss: String(payload.iss),
      aud: String(payload.aud),
      sub,
      exp,
      iat,
    };
  } catch {
    return null;
  }
}

export function isBootstrappedAdmin(decoded: VerifiedFirebaseToken): boolean {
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

export function resolveRequestOrigin(req: IncomingMessage): {
  host: string | undefined;
  protocol: string;
} {
  const forwardedHost = getHeader(req, 'x-forwarded-host');
  const forwardedProto = getHeader(req, 'x-forwarded-proto');
  const host = (forwardedHost || getHeader(req, 'host') || '').split(',')[0]?.trim() || undefined;
  const protocol = (forwardedProto || 'https').split(',')[0]?.trim() || 'https';
  return { host, protocol };
}
