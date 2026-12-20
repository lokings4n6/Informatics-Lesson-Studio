import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BoundedTtsCache,
  buildTtsCacheKey,
  MAX_TTS_TEXT_LENGTH,
  prepareVietnameseTtsText,
  resolveSafeTtsVoice,
} from '../../server/ttsHelper';

test('resolveSafeTtsVoice allows whitelisted voices and defaults safely to Kore', () => {
  assert.equal(resolveSafeTtsVoice('Zephyr'), 'Zephyr');
  assert.equal(resolveSafeTtsVoice('Charon'), 'Charon');
  assert.equal(resolveSafeTtsVoice('unknown-voice'), 'Kore');
  assert.equal(resolveSafeTtsVoice(null), 'Kore');
});

test('prepareVietnameseTtsText sanitizes HTML, trims whitespace, and enforces min/max length', () => {
  const empty = prepareVietnameseTtsText('   ');
  assert.equal(empty.valid, false);

  const ok = prepareVietnameseTtsText('  Xin chào   <b>các em</b> học sinh! <script>alert(1)</script> ');
  assert.equal(ok.valid, true);
  assert.ok(!ok.text.includes('<script>'));
  assert.ok(!ok.text.includes('<b>'));
  assert.ok(ok.text.includes('Xin chào'));

  const longInput = 'a'.repeat(MAX_TTS_TEXT_LENGTH + 200);
  const capped = prepareVietnameseTtsText(longInput);
  assert.equal(capped.valid, true);
  assert.equal(capped.text.length, MAX_TTS_TEXT_LENGTH);
});

test('BoundedTtsCache caches entries and evicts oldest beyond limit', () => {
  const cache = new BoundedTtsCache(2);
  const k1 = buildTtsCacheKey('Kore', 'Mot');
  const k2 = buildTtsCacheKey('Kore', 'Hai');
  const k3 = buildTtsCacheKey('Kore', 'Ba');

  cache.set(k1, { audioBase64: 'AAA', mimeType: 'audio/wav' });
  cache.set(k2, { audioBase64: 'BBB', mimeType: 'audio/wav' });
  // Touch k1 so k2 becomes oldest
  assert.equal(cache.get(k1)?.audioBase64, 'AAA');
  cache.set(k3, { audioBase64: 'CCC', mimeType: 'audio/wav' });

  assert.equal(cache.size, 2);
  assert.equal(cache.get(k2), undefined);
  assert.equal(cache.get(k1)?.audioBase64, 'AAA');
  assert.equal(cache.get(k3)?.audioBase64, 'CCC');
});
