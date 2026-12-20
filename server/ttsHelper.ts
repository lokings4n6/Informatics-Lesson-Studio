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
  audioBase64: string;
  mimeType: string;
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
