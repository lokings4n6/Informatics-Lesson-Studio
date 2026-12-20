import test from 'node:test';
import assert from 'node:assert/strict';
import { buildChunkPlan, splitNdjsonBuffer } from './chunkedUpload';

test('buildChunkPlan splits a 14MB file into exact contiguous 3MB binary slices', () => {
  const size = 14 * 1024 * 1024 + 123;
  const chunkSize = 3 * 1024 * 1024;
  const plan = buildChunkPlan(size, chunkSize);

  assert.equal(plan.length, 5);
  assert.equal(plan[0].start, 0);
  assert.equal(plan[0].size, chunkSize);
  assert.equal(plan[4].end, size);

  const total = plan.reduce((acc, item) => acc + item.size, 0);
  assert.equal(total, size);
});

test('buildChunkPlan returns empty list for zero or negative sizes', () => {
  assert.deepEqual(buildChunkPlan(0), []);
  assert.deepEqual(buildChunkPlan(-10), []);
});

test('splitNdjsonBuffer emits complete JSON lines and retains incomplete tail', () => {
  const { lines, remainder } = splitNdjsonBuffer(
    '{"type":"progress","percent":20}\n{"type":"progress","percent":50}\n{"type":"res'
  );
  assert.deepEqual(lines, [
    '{"type":"progress","percent":20}',
    '{"type":"progress","percent":50}',
  ]);
  assert.equal(remainder, '{"type":"res');
});
