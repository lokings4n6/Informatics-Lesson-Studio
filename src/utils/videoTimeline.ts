import { VideoScene } from '../types/lesson';

export interface SceneTimelineSegment {
  index: number;
  sceneId: string;
  start: number;
  duration: number;
  end: number;
}

export interface SceneLocation {
  index: number;
  sceneStart: number;
  sceneDuration: number;
  localOffset: number;
  localProgress: number;
}

/**
 * Builds the cumulative video timeline using real decoded audio durations
 * whenever available so playback never cuts off spoken Vietnamese narration mid-sentence.
 */
export function buildSceneTimeline(
  scenes: Array<Pick<VideoScene, 'id' | 'durationSeconds'>>,
  measuredDurations: Record<string, number> = {}
): { segments: SceneTimelineSegment[]; totalDuration: number } {
  const segments: SceneTimelineSegment[] = [];
  let cursor = 0;

  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const fallbackDur = Math.max(6, Number(scene.durationSeconds) || 10);
    const measured = measuredDurations[scene.id];
    const duration =
      typeof measured === 'number' && Number.isFinite(measured) && measured > 0.5
        ? measured
        : fallbackDur;

    const start = cursor;
    const end = start + duration;
    segments.push({
      index: i,
      sceneId: scene.id,
      start,
      duration,
      end,
    });
    cursor = end;
  }

  return { segments, totalDuration: cursor };
}

/**
 * Resolves which scene and exact local offset correspond to a global elapsed timestamp.
 */
export function locateSceneAtTime(
  segments: SceneTimelineSegment[],
  elapsed: number
): SceneLocation {
  if (segments.length === 0) {
    return {
      index: 0,
      sceneStart: 0,
      sceneDuration: 1,
      localOffset: 0,
      localProgress: 0,
    };
  }

  const safeElapsed = Math.max(0, Number.isFinite(elapsed) ? elapsed : 0);

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const isLast = i === segments.length - 1;
    if (safeElapsed < seg.end || isLast) {
      const clampedOffset = Math.min(seg.duration, Math.max(0, safeElapsed - seg.start));
      return {
        index: i,
        sceneStart: seg.start,
        sceneDuration: seg.duration,
        localOffset: clampedOffset,
        localProgress: seg.duration > 0 ? Math.min(1, clampedOffset / seg.duration) : 0,
      };
    }
  }

  const last = segments[segments.length - 1];
  return {
    index: last.index,
    sceneStart: last.start,
    sceneDuration: last.duration,
    localOffset: last.duration,
    localProgress: 1,
  };
}

/**
 * Maps a scrubbed local offset inside a scene to the exact HTMLAudioElement.currentTime,
 * safely clamping slightly before EOF so seeking near the end never skips prematurely.
 */
export function computeSeekAudioTime(
  localOffset: number,
  sceneDuration: number,
  audioDuration: number
): number {
  if (!Number.isFinite(audioDuration) || audioDuration <= 0.2) return 0;
  const safeSceneDur = Math.max(0.2, Number.isFinite(sceneDuration) ? sceneDuration : audioDuration);
  const ratio = Math.min(1, Math.max(0, (Number.isFinite(localOffset) ? localOffset : 0) / safeSceneDur));
  const target = ratio * audioDuration;
  return Math.min(Math.max(0, audioDuration - 0.15), Math.max(0, target));
}
