import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_GEMINI_MODELS,
  isRateLimitError,
  resolveGeminiModelChain,
  runWithModelFallback,
} from '../../server/geminiFallback';

test('resolveGeminiModelChain defaults to gemini-helium and skips deprecated models', () => {
  const defaultChain = resolveGeminiModelChain();
  assert.equal(defaultChain[0], 'gemini-helium');
  assert.equal(defaultChain[1], 'gemini-3.5-flash-lite');
  assert.deepEqual(defaultChain, [...DEFAULT_GEMINI_MODELS]);

  const skippedDeprecated = resolveGeminiModelChain('gemini-2.0-flash');
  assert.equal(skippedDeprecated[0], 'gemini-helium');
  assert.equal(skippedDeprecated.includes('gemini-2.0-flash'), false);

  const withValidOverride = resolveGeminiModelChain('gemini-2.5-flash-preview-12-2025');
  assert.equal(withValidOverride[0], 'gemini-2.5-flash-preview-12-2025');
  assert.equal(withValidOverride[1], 'gemini-helium');
});

test('isRateLimitError detects HTTP 429, RESOURCE_EXHAUSTED, and quota messages', () => {
  assert.equal(isRateLimitError({ status: 429, message: 'Too Many Requests' }), true);
  assert.equal(isRateLimitError(new Error('RESOURCE_EXHAUSTED: quota exceeded')), true);
  assert.equal(isRateLimitError({ status: 400, message: 'Bad Request' }), false);
});

test('runWithModelFallback switches immediately on 429 without wasting retries on exhausted model', async () => {
  const calls: string[] = [];
  const fallbacks: Array<{ failedModel: string; nextModel: string; reason: string }> = [];

  const result = await runWithModelFallback({
    models: ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'],
    maxRetriesPerModel: 2,
    delayFn: async () => undefined,
    execute: async (model) => {
      calls.push(model);
      if (model === 'gemini-helium') {
        const err = new Error('429 RESOURCE_EXHAUSTED') as Error & { status?: number };
        err.status = 429;
        throw err;
      }
      return `ok:${model}`;
    },
    onFallback: ({ failedModel, nextModel, reason }) => {
      fallbacks.push({ failedModel, nextModel, reason });
    },
  });

  assert.equal(result.value, 'ok:gemini-3.5-flash-lite');
  assert.equal(result.modelUsed, 'gemini-3.5-flash-lite');
  assert.equal(result.fallbackTriggered, true);
  assert.deepEqual(calls, ['gemini-helium', 'gemini-3.5-flash-lite']);
  assert.deepEqual(fallbacks, [
    { failedModel: 'gemini-helium', nextModel: 'gemini-3.5-flash-lite', reason: 'rate_limit' },
  ]);
});

test('runWithModelFallback rethrows 400/401/403 immediately without falling back', async () => {
  const calls: string[] = [];
  await assert.rejects(
    runWithModelFallback({
      models: ['gemini-helium', 'gemini-3.5-flash-lite'],
      execute: async (model) => {
        calls.push(model);
        const err = new Error('Invalid API key') as Error & { status?: number };
        err.status = 401;
        throw err;
      },
    }),
    /Invalid API key/
  );
  assert.deepEqual(calls, ['gemini-helium']);
});

test('runWithModelFallback returns friendly 429 error when all models hit rate limit', async () => {
  await assert.rejects(
    runWithModelFallback({
      models: ['gemini-helium', 'gemini-3.5-flash-lite'],
      execute: async () => {
        const err = new Error('Quota exceeded') as Error & { status?: number };
        err.status = 429;
        throw err;
      },
    }),
    (err: unknown) => {
      const e = err as Error & { status?: number };
      return e.status === 429 && /vượt hạn mức/.test(e.message);
    }
  );
});
