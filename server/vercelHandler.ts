import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApiApp } from './apiApp.ts';

const app = createApiApp();

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  const rawUrl = req.url || '/';
  try {
    const parsedUrl = new URL(rawUrl, 'http://localhost');
    const rewrittenPath = parsedUrl.searchParams.get('__path');
    if (rewrittenPath !== null) {
      parsedUrl.searchParams.delete('__path');
      const remainingQuery = parsedUrl.searchParams.toString();
      const cleanPath = rewrittenPath.replace(/^\/+/, '');
      req.url = `/api/${cleanPath}${remainingQuery ? `?${remainingQuery}` : ''}`;
    }
  } catch {
    // Keep original req.url if URL parsing fails
  }

  app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
