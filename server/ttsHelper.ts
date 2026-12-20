import crypto from 'node:crypto';
import { sanitizePlainText } from '../src/utils/security';

export const DEFAULT_TTS_VOICE = 'Kore';
export const MAX_TTS_TEXT_LENGTH = 1500;
export const ALLOWED_TTS_VOICES = ['Kore', 'Zephyr', 'Charon', 'Puck', 'Fenrir'] as const;

export type TtsVoiceName = (typeof ALLOWED_TTS_VOICES)[number];

export function resolveSafeTtsVoice(raw: unknown): TtsVoiceName {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if ((ALLOWED_TTS_VOICES as readonly string[]).includes(trimmed)) {
      return trimmed as TtsVoiceName;
    }
  }
  return DEFAULT_TTS_VOICE;
}

export function prepareVietnameseTtsText(raw: unknown): {
  valid: boolean;
  text: string;
  error?: string;
} {
  if (typeof raw !== 'string') {
    return { valid: false, text: '', error: 'Thiếu nội dung lời giảng cần đọc.' };
  }
  const cleaned = sanitizePlainText(raw)
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length < 3) {
    return { valid: false, text: '', error: 'Nội dung lời giảng quá ngắn để tạo giọng đọc.' };
  }

  return {
    valid: true,
    text: cleaned.slice(0, MAX_TTS_TEXT_LENGTH),
  };
}

export function buildTtsCacheKey(voice: TtsVoiceName, text: string): string {
  return crypto.createHash('sha256').update(`${voice}::vi-VN::${text}`).digest('hex');
}

export interface CachedTtsAudio {
  audioBuffer?: Buffer;
  audioBase64?: string;
  mimeType: string;
}

/**
 * Splits Vietnamese narration text into natural chunks <= maxChunkLen characters
 * (splitting along sentence punctuation first, then commas/semicolons, then word boundaries)
 * so Google Translate TTS never truncates inputs > 200 characters.
 */
export function splitVietnameseTtsChunks(text: string, maxChunkLen = 180): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (normalized.length <= maxChunkLen) return [normalized];

  const hardSliceWords = (segment: string): string[] => {
    const words = segment.split(/\s+/).filter(Boolean);
    const out: string[] = [];
    let current = '';
    for (const word of words) {
      if (word.length > maxChunkLen) {
        if (current) {
          out.push(current);
          current = '';
        }
        for (let i = 0; i < word.length; i += maxChunkLen) {
          out.push(word.slice(i, i + maxChunkLen));
        }
        continue;
      }
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= maxChunkLen) {
        current = candidate;
      } else {
        if (current) out.push(current);
        current = word;
      }
    }
    if (current) out.push(current);
    return out;
  };

  // First split on sentence boundaries (. ! ? …)
  const sentences = normalized
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Refine any sentence still > maxChunkLen along commas / semicolons / colons
  const clauses: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= maxChunkLen) {
      clauses.push(sentence);
    } else {
      const parts = sentence
        .split(/(?<=[,;:])\s+/)
        .map((p) => p.trim())
        .filter(Boolean);
      for (const part of parts) {
        if (part.length <= maxChunkLen) {
          clauses.push(part);
        } else {
          clauses.push(...hardSliceWords(part));
        }
      }
    }
  }

  // Greedily merge adjacent short clauses while keeping total <= maxChunkLen
  const merged: string[] = [];
  let buffer = '';
  for (const clause of clauses) {
    const candidate = buffer ? `${buffer} ${clause}` : clause;
    if (candidate.length <= maxChunkLen) {
      buffer = candidate;
    } else {
      if (buffer) merged.push(buffer);
      buffer = clause;
    }
  }
  if (buffer) merged.push(buffer);

  return merged;
}

export function buildGoogleTranslateTtsUrl(chunkText: string): string {
  const url = new URL('https://translate.googleapis.com/translate_tts');
  url.searchParams.set('ie', 'UTF-8');
  url.searchParams.set('tl', 'vi');
  url.searchParams.set('client', 'tw-ob');
  url.searchParams.set('q', chunkText);
  return url.toString();
}

export class BoundedTtsCache {
  private readonly maxEntries: number;
  private readonly map = new Map<string, CachedTtsAudio>();

  constructor(maxEntries = 60) {
    this.maxEntries = Math.max(1, maxEntries);
  }

  get(key: string): CachedTtsAudio | undefined {
    const value = this.map.get(key);
    if (!value) return undefined;
    // Refresh recency
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }

  set(key: string, value: CachedTtsAudio): void {
    if (this.map.has(key)) {
      this.map.delete(key);
    } else if (this.map.size >= this.maxEntries) {
      const oldestKey = this.map.keys().next().value;
      if (oldestKey !== undefined) {
        this.map.delete(oldestKey);
      }
    }
    this.map.set(key, value);
  }

  get size(): number {
    return this.map.size;
  }
}
