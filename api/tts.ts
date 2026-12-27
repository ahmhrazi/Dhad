import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { getHeader, readJsonBody, sendJson } from './_auth.js';

const ttsSchema = z.object({
  text: z.string().trim().min(1).max(600),
  voice: z.enum(['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr']).default('Kore'),
});

const MAX_TTS_CACHE_ENTRIES = 120;
const ttsAudioCache = new Map<string, { audioBase64: string; mimeType: string }>();

const rateLimitWindowMs = 60_000;
const maxTtsPerWindow = 30;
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

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON payload.' });
    return;
  }

  const parsed = ttsSchema.safeParse(body);
  if (!parsed.success) {
    sendJson(res, 400, { error: 'Invalid text-to-speech payload.' });
    return;
  }

  const { text, voice } = parsed.data;
  const cacheKey = `${voice}::${text}`;
  const cached = ttsAudioCache.get(cacheKey);
  if (cached) {
    sendJson(res, 200, {
      audioBase64: cached.audioBase64,
      mimeType: cached.mimeType,
      cached: true,
      provider: 'gemini-3.8-flash-lite-tts',
    });
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    sendJson(res, 503, {
      error: 'GEMINI_API_KEY not configured on server.',
      fallback: true,
    });
    return;
  }

  const ipKey = (getHeader(req, 'x-forwarded-for') || '').split(',')[0]?.trim() || 'anonymous';
  if (isTtsRateLimited(ipKey)) {
    sendJson(res, 429, {
      error: 'Too many audio synthesis requests. Please wait a moment.',
      fallback: true,
    });
    return;
  }

  const audioAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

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
      sendJson(res, 502, {
        error: 'No audio data returned by TTS model.',
        fallback: true,
      });
      return;
    }

    const mimeType = audio.mime_type || 'audio/wav';
    if (ttsAudioCache.size >= MAX_TTS_CACHE_ENTRIES) {
      const oldestKey = ttsAudioCache.keys().next().value;
      if (oldestKey !== undefined) {
        ttsAudioCache.delete(oldestKey);
      }
    }
    ttsAudioCache.set(cacheKey, { audioBase64: audio.data, mimeType });

    sendJson(res, 200, {
      audioBase64: audio.data,
      mimeType,
      cached: false,
      provider: 'gemini-3.8-flash-lite-tts',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const isQuota = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');
    console.warn('Gemini TTS error:', msg);
    sendJson(res, isQuota ? 429 : 502, {
      error: isQuota
        ? 'TTS quota reached. Using browser pronunciation fallback.'
        : 'Could not synthesize audio right now.',
      fallback: true,
    });
  }
}
