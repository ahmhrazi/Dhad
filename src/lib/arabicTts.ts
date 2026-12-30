/**
 * Client-side Arabic speech playback powered by Gemini 3.8 Flash Lite TTS
 * with in-memory caching, in-flight request deduplication, and automatic
 * fallback to the browser's built-in SpeechSynthesis API.
 */

export type ArabicTtsVoice = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

interface TtsOptions {
  text: string;
  rate?: number;
  voice?: ArabicTtsVoice;
  onLoading?: (loading: boolean) => void;
  onStart?: () => void;
  onEnd?: () => void;
}

const MAX_CLIENT_CACHE = 150;
const COOLDOWN_STORAGE_KEY = 'abc_tts_cooldown_until';
const audioDataUrlCache = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<string | null>>();

let activeAudioEl: HTMLAudioElement | null = null;
let activePlaybackToken = 0;
let ttsCooldownUntil = 0;

function getTtsCooldownUntil(): number {
  if (ttsCooldownUntil > Date.now()) return ttsCooldownUntil;
  if (typeof window !== 'undefined') {
    try {
      const stored = Number(window.sessionStorage.getItem(COOLDOWN_STORAGE_KEY) || 0);
      if (stored > Date.now()) {
        ttsCooldownUntil = stored;
        return stored;
      }
    } catch {
      // ignore storage access issues
    }
  }
  return 0;
}

function setTtsCooldown(retryAfterMs: number): void {
  const safeMs = Math.min(Math.max(retryAfterMs, 15_000), 24 * 3600_000);
  ttsCooldownUntil = Date.now() + safeMs;
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(COOLDOWN_STORAGE_KEY, String(ttsCooldownUntil));
    } catch {
      // ignore storage access issues
    }
  }
}

function getClientCached(key: string): string | null {
  const val = audioDataUrlCache.get(key);
  if (!val) return null;
  audioDataUrlCache.delete(key);
  audioDataUrlCache.set(key, val);
  return val;
}

function setClientCached(key: string, dataUrl: string): void {
  if (audioDataUrlCache.size >= MAX_CLIENT_CACHE) {
    const oldest = audioDataUrlCache.keys().next().value;
    if (oldest !== undefined) {
      audioDataUrlCache.delete(oldest);
    }
  }
  audioDataUrlCache.set(key, dataUrl);
}

export function stopArabicSpeech(): void {
  activePlaybackToken += 1;
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore teardown errors
    }
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function mapAiPlaybackRate(rate: number): number {
  if (rate <= 0.65) return 0.78;
  if (rate <= 0.88) return 0.94;
  return Math.min(1.35, Math.max(0.7, rate));
}

function pickArabicVoice(): SpeechSynthesisVoice | null {
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    return (
      voices.find((v) => v.lang.toLowerCase() === 'ar-sa') ||
      voices.find((v) => v.lang.toLowerCase() === 'ar-eg') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ||
      null
    );
  } catch {
    return null;
  }
}

function playBrowserFallback(
  text: string,
  rate: number,
  token: number,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const arabicVoice = pickArabicVoice();
    if (arabicVoice) {
      utter.voice = arabicVoice;
      utter.lang = arabicVoice.lang;
    } else {
      utter.lang = 'ar-SA';
    }
    utter.rate = rate;
    utter.onstart = () => {
      if (token === activePlaybackToken) onStart?.();
    };
    utter.onend = () => {
      if (token === activePlaybackToken) onEnd?.();
    };
    utter.onerror = () => {
      if (token === activePlaybackToken) onEnd?.();
    };
    window.speechSynthesis.speak(utter);
  } catch {
    if (token === activePlaybackToken) onEnd?.();
  }
}

async function fetchGeminiAudioUrl(text: string, voice: ArabicTtsVoice): Promise<string | null> {
  const key = `${voice}::${text}`;
  const cached = getClientCached(key);
  if (cached) return cached;

  if (Date.now() < getTtsCooldownUntil()) {
    return null;
  }

  const inflight = inFlightRequests.get(key);
  if (inflight) return inflight;

  const requestPromise = (async (): Promise<string | null> => {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice }),
      });
      if (!res.ok) {
        if (res.status === 429) {
          setTtsCooldown(15 * 60_000);
        }
        return null;
      }
      const payload = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        fallback?: boolean;
        retryAfterMs?: number;
      };
      if (payload.fallback || !payload.audioBase64) {
        if (payload.retryAfterMs) {
          setTtsCooldown(payload.retryAfterMs);
        } else if (payload.fallback) {
          setTtsCooldown(5 * 60_000);
        }
        return null;
      }
      const mimeType = payload.mimeType || 'audio/wav';
      const dataUrl = `data:${mimeType};base64,${payload.audioBase64}`;
      setClientCached(key, dataUrl);
      return dataUrl;
    } catch {
      return null;
    } finally {
      inFlightRequests.delete(key);
    }
  })();

  inFlightRequests.set(key, requestPromise);
  return requestPromise;
}

export async function playArabicSpeech({
  text,
  rate = 0.86,
  voice = 'Kore',
  onLoading,
  onStart,
  onEnd,
}: TtsOptions): Promise<void> {
  const cleaned = text.trim();
  if (!cleaned) {
    onEnd?.();
    return;
  }

  stopArabicSpeech();
  const token = activePlaybackToken;

  const cacheKey = `${voice}::${cleaned}`;
  const alreadyCached = getClientCached(cacheKey);
  if (!alreadyCached && Date.now() >= getTtsCooldownUntil()) {
    onLoading?.(true);
  }

  const dataUrl =
    alreadyCached ??
    (Date.now() < getTtsCooldownUntil() ? null : await fetchGeminiAudioUrl(cleaned, voice));
  if (token !== activePlaybackToken) {
    onLoading?.(false);
    return;
  }
  onLoading?.(false);

  if (!dataUrl) {
    playBrowserFallback(cleaned, rate, token, onStart, onEnd);
    return;
  }

  try {
    const audio = new Audio(dataUrl);
    audio.playbackRate = mapAiPlaybackRate(rate);
    activeAudioEl = audio;
    audio.onplay = () => {
      if (token === activePlaybackToken) onStart?.();
    };
    audio.onended = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      if (token === activePlaybackToken) onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      if (token === activePlaybackToken) {
        playBrowserFallback(cleaned, rate, token, onStart, onEnd);
      }
    };
    await audio.play();
  } catch {
    if (token === activePlaybackToken) {
      playBrowserFallback(cleaned, rate, token, onStart, onEnd);
    }
  }
}
