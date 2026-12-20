import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BoundedTtsCache,
  buildGoogleTranslateTtsUrl,
  buildTtsCacheKey,
  MAX_TTS_TEXT_LENGTH,
  prepareVietnameseTtsText,
  resolveSafeTtsVoice,
  splitVietnameseTtsChunks,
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

test('splitVietnameseTtsChunks splits >200 char paragraphs along punctuation cleanly under 180 chars', () => {
  const longText =
    'Phần mềm thiết kế đồ họa giúp tạo hình minh họa sắc nét cho sách báo và áp phích. ' +
    'Khi phóng to hay thu nhỏ hình ảnh vec tơ, các đường nét vẫn luôn mượt mà, không hề bị vỡ hạt hay mờ nhòe như ảnh điểm ảnh thông thường. ' +
    'Trong bài học hôm nay, các em sẽ làm quen với giao diện chính, bảng màu và cách kết hợp các hình khối cơ bản.';
  const chunks = splitVietnameseTtsChunks(longText, 180);
  assert.ok(chunks.length >= 2);
  for (const c of chunks) {
    assert.ok(c.length > 0 && c.length <= 180, `Chunk too long: ${c.length}`);
  }
  assert.equal(chunks.join(' ').replace(/\s+/g, ' ').trim(), longText);

  const url = buildGoogleTranslateTtsUrl('Xin chào các em');
  assert.ok(url.startsWith('https://translate.googleapis.com/translate_tts?'));
  assert.ok(url.includes('tl=vi'));
  assert.ok(url.includes('client=tw-ob'));
});

test('BoundedTtsCache caches entries and evicts oldest beyond limit', () => {
  const cache = new BoundedTtsCache(2);
  const k1 = buildTtsCacheKey('Kore', 'Mot');
  const k2 = buildTtsCacheKey('Kore', 'Hai');
  const k3 = buildTtsCacheKey('Kore', 'Ba');

  cache.set(k1, { audioBuffer: Buffer.from('AAA'), mimeType: 'audio/mpeg' });
  cache.set(k2, { audioBuffer: Buffer.from('BBB'), mimeType: 'audio/mpeg' });
  // Touch k1 so k2 becomes oldest
  assert.equal(cache.get(k1)?.audioBuffer?.toString(), 'AAA');
  cache.set(k3, { audioBuffer: Buffer.from('CCC'), mimeType: 'audio/mpeg' });

  assert.equal(cache.size, 2);
  assert.equal(cache.get(k2), undefined);
  assert.equal(cache.get(k1)?.audioBuffer?.toString(), 'AAA');
  assert.equal(cache.get(k3)?.audioBuffer?.toString(), 'CCC');
});
