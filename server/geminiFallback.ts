export const DEFAULT_GEMINI_MODELS = [
  'gemini-helium',
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
] as const;

const DEPRECATED_MODELS = new Set([
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-pro',
  'gemini-2.0-flash',
  'gemini-2.0-pro',
  'gemini-2.0-flash-thinking',
]);

export function resolveGeminiModelChain(preferredModel?: string): string[] {
  const candidates: string[] = [];
  const trimmed = preferredModel?.trim();
  if (trimmed && !DEPRECATED_MODELS.has(trimmed.toLowerCase())) {
    candidates.push(trimmed);
  }
  for (const model of DEFAULT_GEMINI_MODELS) {
    if (!candidates.includes(model)) {
      candidates.push(model);
    }
  }
  return candidates;
}

export function extractErrorStatus(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const record = err as Record<string, unknown>;
  const raw = record.status ?? record.statusCode ?? record.code;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string' && /^\d{3}$/.test(raw)) return Number(raw);
  return undefined;
}

export function isRateLimitError(err: unknown): boolean {
  const status = extractErrorStatus(err);
  if (status === 429) return true;
  const msg = String((err as { message?: unknown })?.message ?? err ?? '').toLowerCase();
  return (
    msg.includes('resource_exhausted') ||
    msg.includes('rate limit') ||
    msg.includes('quota') ||
    /\b429\b/.test(msg)
  );
}

export function isModelUnavailableError(err: unknown): boolean {
  const status = extractErrorStatus(err);
  const msg = String((err as { message?: unknown })?.message ?? '').toLowerCase();
  if (status === 404) return true;
  return msg.includes('model') && (msg.includes('not found') || msg.includes('not supported'));
}

export function isRetryableSameModelError(err: unknown): boolean {
  if (isRateLimitError(err)) return false;
  const status = extractErrorStatus(err);
  if (status !== undefined && status >= 500 && status < 600) return true;
  const msg = String((err as { message?: unknown })?.message ?? '').toLowerCase();
  return msg.includes('fetch failed') || msg.includes('econnreset') || msg.includes('etimedout');
}

export function isNonRetryableClientError(err: unknown): boolean {
  if (isRateLimitError(err) || isModelUnavailableError(err)) return false;
  const status = extractErrorStatus(err);
  return status === 400 || status === 401 || status === 403;
}

export interface RunWithModelFallbackOptions<T> {
  models?: string[];
  maxRetriesPerModel?: number;
  baseDelayMs?: number;
  delayFn?: (ms: number) => Promise<void>;
  execute: (model: string) => Promise<T>;
  onFallback?: (info: {
    failedModel: string;
    nextModel: string;
    reason: 'rate_limit' | 'unavailable' | 'server_error';
    error: unknown;
  }) => void;
}

export interface RunWithModelFallbackResult<T> {
  value: T;
  modelUsed: string;
  attemptedModels: string[];
  fallbackTriggered: boolean;
}

export async function runWithModelFallback<T>(
  options: RunWithModelFallbackOptions<T>
): Promise<RunWithModelFallbackResult<T>> {
  const models = options.models?.length ? options.models : [...DEFAULT_GEMINI_MODELS];
  const maxRetriesPerModel = options.maxRetriesPerModel ?? 1;
  const baseDelayMs = options.baseDelayMs ?? 600;
  const delayFn = options.delayFn ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));

  const attemptedModels: string[] = [];
  let lastError: unknown;
  let allRateLimited = true;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const nextModel = models[i + 1];
    attemptedModels.push(model);

    for (let attempt = 0; attempt <= maxRetriesPerModel; attempt++) {
      try {
        const value = await options.execute(model);
        return {
          value,
          modelUsed: model,
          attemptedModels,
          fallbackTriggered: i > 0,
        };
      } catch (err) {
        lastError = err;

        if (isNonRetryableClientError(err)) {
          throw err;
        }

        if (isRateLimitError(err)) {
          if (nextModel) {
            options.onFallback?.({
              failedModel: model,
              nextModel,
              reason: 'rate_limit',
              error: err,
            });
            break;
          }
          break;
        }

        allRateLimited = false;

        if (isModelUnavailableError(err)) {
          if (nextModel) {
            options.onFallback?.({
              failedModel: model,
              nextModel,
              reason: 'unavailable',
              error: err,
            });
            break;
          }
          break;
        }

        if (isRetryableSameModelError(err) && attempt < maxRetriesPerModel) {
          await delayFn(baseDelayMs * Math.pow(2, attempt));
          continue;
        }

        if (nextModel) {
          options.onFallback?.({
            failedModel: model,
            nextModel,
            reason: 'server_error',
            error: err,
          });
          break;
        }
        throw err;
      }
    }
  }

  if (allRateLimited) {
    const exhaustedErr = new Error(
      `Tất cả các model Gemini (${attemptedModels.join(', ')}) đều đang vượt hạn mức lượt gọi (429). Vui lòng thử lại sau ít phút.`
    ) as Error & { status?: number };
    exhaustedErr.status = 429;
    throw exhaustedErr;
  }

  throw lastError;
}
