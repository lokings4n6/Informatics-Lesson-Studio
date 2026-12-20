import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSceneTimeline,
  computeSeekAudioTime,
  locateSceneAtTime,
} from './videoTimeline';

test('buildSceneTimeline prefers real decoded audio durations over static estimates', () => {
  const scenes = [
    { id: 's1', durationSeconds: 15 },
    { id: 's2', durationSeconds: 15 },
    { id: 's3', durationSeconds: 16 },
  ];
  const { segments, totalDuration } = buildSceneTimeline(scenes, {
    s1: 18.4,
    s2: 19.2,
  });

  assert.equal(segments.length, 3);
  assert.equal(segments[0].start, 0);
  assert.equal(segments[0].duration, 18.4);
  assert.equal(segments[1].start, 18.4);
  assert.equal(segments[1].duration, 19.2);
  assert.equal(segments[2].duration, 16); // falls back cleanly
  assert.ok(Math.abs(totalDuration - (18.4 + 19.2 + 16)) < 0.001);
});

test('locateSceneAtTime maps global elapsed timestamps cleanly across segments', () => {
  const { segments } = buildSceneTimeline(
    [
      { id: 's1', durationSeconds: 10 },
      { id: 's2', durationSeconds: 20 },
    ],
    {}
  );

  const loc1 = locateSceneAtTime(segments, 4);
  assert.equal(loc1.index, 0);
  assert.equal(loc1.localOffset, 4);
  assert.equal(loc1.localProgress, 0.4);

  const loc2 = locateSceneAtTime(segments, 15);
  assert.equal(loc2.index, 1);
  assert.equal(loc2.sceneStart, 10);
  assert.equal(loc2.localOffset, 5);
  assert.equal(loc2.localProgress, 0.25);

  const locEnd = locateSceneAtTime(segments, 999);
  assert.equal(locEnd.index, 1);
  assert.equal(locEnd.localProgress, 1);
});

test('computeSeekAudioTime seeks accurately and clamps safely before EOF', () => {
  assert.equal(computeSeekAudioTime(0, 15, 18), 0);
  assert.equal(computeSeekAudioTime(7.5, 15, 18), 9);
  assert.ok(computeSeekAudioTime(15, 15, 18) <= 17.85);
  assert.equal(computeSeekAudioTime(5, 10, NaN), 0);
});
