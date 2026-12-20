import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  Lightbulb,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { VideoScene } from '../types/lesson';
import {
  cleanStudentText,
  formatStudentTakeaway,
  getActiveCue,
  pickScenePalette,
  resolveVideoIllustrationKind,
  splitNarrationIntoCues,
} from '../utils/videoVisuals';
import {
  buildSceneTimeline,
  computeSeekAudioTime,
  locateSceneAtTime,
} from '../utils/videoTimeline';
import { drawSceneIllustration, roundRectPath } from '../utils/videoCanvasDraw';

interface ExplainerPlayerProps {
  scenes: VideoScene[];
  lessonTitle: string;
  subject?: string;
}

interface CachedAudioEntry {
  blobUrl: string;
  duration: number | null;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = words[i];
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}

export const ExplainerPlayer: React.FC<ExplainerPlayerProps> = ({
  scenes,
  lessonTitle,
  subject = '',
}) => {
  const safeScenes = scenes.length > 0 ? scenes : [];

  const [measuredDurations, setMeasuredDurations] = useState<Record<string, number>>({});
  const { segments, totalDuration } = useMemo(
    () => buildSceneTimeline(safeScenes, measuredDurations),
    [safeScenes, measuredDurations]
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [scrubPreviewElapsed, setScrubPreviewElapsed] = useState<number | null>(null);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [playbackNonce, setPlaybackNonce] = useState(0);
  const [audioStatus, setAudioStatus] = useState<'ready' | 'loading' | 'playing' | 'fallback'>(
    'ready'
  );
  const [audioNotice, setAudioNotice] = useState<string>(
    'Đã tích hợp giọng đọc tiếng Việt — nhấn Phát bài giảng để lắng nghe.'
  );

  // Playback token + AbortController refs (Rule 1)
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playbackTokenRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const prefetchControllersRef = useRef<Set<AbortController>>(new Set());

  // Audio cache & timeline refs
  const audioCacheRef = useRef<Map<string, CachedAudioEntry>>(new Map());
  const failedKeysRef = useRef<Set<string>>(new Set());
  const desiredSeekOffsetRef = useRef<number | null>(null);
  const isPointerDraggingRef = useRef<boolean>(false);
  const scrubDebounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestScrubValueRef = useRef<number>(0);
  const latestSegmentsRef = useRef(segments);
  const latestSafeScenesRef = useRef(safeScenes);
  const isPlayingRef = useRef(isPlaying);
  const latestElapsedRef = useRef(elapsed);
  const audioStatusRef = useRef(audioStatus);
  const playbackRateRef = useRef(playbackRate);
  const mountedRef = useRef(true);

  useEffect(() => {
    latestSegmentsRef.current = segments;
    latestSafeScenesRef.current = safeScenes;
  }, [segments, safeScenes]);

  useEffect(() => {
    latestElapsedRef.current = elapsed;
  }, [elapsed]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    audioStatusRef.current = audioStatus;
  }, [audioStatus]);

  useEffect(() => {
    playbackRateRef.current = playbackRate;
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  /**
   * Rule 1: Immediately invalidates pending playback token, aborts any in-flight
   * /api/tts fetches, pauses & completely releases the HTMLAudioElement, and
   * cancels any browser speech fallback.
   */
  const stopAndReleaseAudio = useCallback(() => {
    playbackTokenRef.current += 1;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    prefetchControllersRef.current.forEach((ctrl) => ctrl.abort());
    prefetchControllersRef.current.clear();

    const el = audioRef.current;
    if (el) {
      el.pause();
      el.ontimeupdate = null;
      el.oncanplay = null;
      el.onloadedmetadata = null;
      el.onended = null;
      el.onerror = null;
      try {
        el.currentTime = 0;
      } catch {
        // ignore if audio metadata wasn't loaded
      }
      el.removeAttribute('src');
      el.load();
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Reset timeline & audio when switching to a different lesson
  const lessonSignature = useMemo(
    () => safeScenes.map((s) => `${s.id}:${s.narrationText.length}`).join('|'),
    [safeScenes]
  );

  useEffect(() => {
    stopAndReleaseAudio();
    setIsPlaying(false);
    setScrubPreviewElapsed(null);
    setElapsed(0);
    setMeasuredDurations({});
    desiredSeekOffsetRef.current = null;
    setAudioStatus('ready');
  }, [lessonSignature, stopAndReleaseAudio]);

  // Full cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (scrubDebounceTimerRef.current) clearTimeout(scrubDebounceTimerRef.current);
      stopAndReleaseAudio();
      audioCacheRef.current.forEach((entry) => URL.revokeObjectURL(entry.blobUrl));
      audioCacheRef.current.clear();
    };
  }, [stopAndReleaseAudio]);

  // Displayed time prioritizes live scrub preview during drag so UI responds at 60fps
  const displayElapsed = scrubPreviewElapsed !== null ? scrubPreviewElapsed : elapsed;

  const location = useMemo(
    () => locateSceneAtTime(segments, displayElapsed),
    [segments, displayElapsed]
  );
  const activeIndex = location.index;
  const activeScene = safeScenes[activeIndex] ?? null;
  const localProgress = location.localProgress;
  const latestLocationOffsetRef = useRef<number>(0);
  const latestActiveDurationRef = useRef<number>(10);
  latestLocationOffsetRef.current = location.localOffset;
  latestActiveDurationRef.current = location.sceneDuration;

  const getSceneAudioKey = useCallback((scene: VideoScene) => {
    const cleanNarration = cleanStudentText(scene.narrationText);
    return `vi::${scene.id}::${cleanNarration}`;
  }, []);

  // Rule 3: No beep/chime on fallback; quietly try Vietnamese browser voice or keep synced subtitles
  const speakBrowserFallback = useCallback(
    (text: string, token: number, sceneIdx: number) => {
      if (token !== playbackTokenRef.current || !isPlayingRef.current) return;

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const voices = window.speechSynthesis.getVoices();
        const viVoice = voices.find((v) => v.lang.toLowerCase().startsWith('vi'));
        if (viVoice) {
          try {
            window.speechSynthesis.cancel();
            const utt = new SpeechSynthesisUtterance(text);
            utt.lang = 'vi-VN';
            utt.voice = viVoice;
            utt.rate = playbackRateRef.current;
            utt.onend = () => {
              if (token !== playbackTokenRef.current || !isPlayingRef.current) return;
              const segs = latestSegmentsRef.current;
              const nextIdx = sceneIdx + 1;
              if (nextIdx < segs.length) {
                desiredSeekOffsetRef.current = 0;
                setElapsed(segs[nextIdx].start);
                setPlaybackNonce((n) => n + 1);
              } else {
                const endTime = segs[segs.length - 1]?.end ?? 0;
                setElapsed(endTime);
                setIsPlaying(false);
                setAudioStatus('ready');
              }
            };
            window.speechSynthesis.speak(utt);
            setAudioStatus('playing');
            setAudioNotice('Đang phát bằng giọng đọc tiếng Việt của trình duyệt.');
            return;
          } catch {
            // continue to silent subtitle fallback
          }
        }
      }

      setAudioStatus('fallback');
      setAudioNotice('Chưa tải được giọng đọc lúc này — em có thể theo dõi phụ đề đồng bộ bên dưới.');
    },
    []
  );

  // Background prefetcher with isolated AbortController cancelled whenever stopAndReleaseAudio runs
  const prefetchUpcomingScenes = useCallback(
    (startIdx: number, token: number) => {
      const list = latestSafeScenesRef.current;
      if (list.length <= 1) return;

      for (let i = startIdx + 1; i < list.length; i++) {
        if (!mountedRef.current || token !== playbackTokenRef.current) return;
        const sc = list[i];
        const cleanText = cleanStudentText(sc.narrationText);
        if (!cleanText) continue;
        const key = getSceneAudioKey(sc);
        if (audioCacheRef.current.has(key) || failedKeysRef.current.has(key)) continue;

        const ctrl = new AbortController();
        prefetchControllersRef.current.add(ctrl);

        fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: ctrl.signal,
          body: JSON.stringify({ text: cleanText }),
        })
          .then(async (resp) => {
            const ct = (resp.headers.get('content-type') || '').toLowerCase();
            if (!resp.ok || !ct.startsWith('audio/')) return;
            const blob = await resp.blob();
            if (!mountedRef.current || blob.size === 0) return;
            audioCacheRef.current.set(key, {
              blobUrl: URL.createObjectURL(blob),
              duration: null,
            });
          })
          .catch(() => {
            // Silently ignore aborted or failed background prefetches
          })
          .finally(() => {
            prefetchControllersRef.current.delete(ctrl);
          });
      }
    },
    [getSceneAudioKey]
  );

  // Core audio orchestration effect: strict token + AbortController + canplay readiness gate
  useEffect(() => {
    if (!activeScene) return;

    if (!isPlaying || !narrationEnabled || scrubPreviewElapsed !== null) {
      return;
    }

    const cleanNarration = cleanStudentText(activeScene.narrationText);
    if (!cleanNarration) return;

    // Issue new token & controller for this exact scene playback attempt
    stopAndReleaseAudio();
    const myToken = playbackTokenRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const cacheKey = getSceneAudioKey(activeScene);
    const requestedOffset =
      desiredSeekOffsetRef.current !== null
        ? desiredSeekOffsetRef.current
        : Math.max(0, latestLocationOffsetRef.current);
    desiredSeekOffsetRef.current = null;

    const attachAndPlayEntry = (entry: CachedAudioEntry) => {
      if (myToken !== playbackTokenRef.current || !isPlayingRef.current || !mountedRef.current) {
        return;
      }

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const el = audioRef.current;
      el.preload = 'auto';
      el.playbackRate = playbackRateRef.current;

      let playbackStarted = false;

      const handleReadyAndPlay = () => {
        if (playbackStarted) return;
        if (myToken !== playbackTokenRef.current || !isPlayingRef.current) return;
        playbackStarted = true;

        const seg = latestSegmentsRef.current[activeIndex];
        const realDuration =
          Number.isFinite(el.duration) && el.duration > 0.3
            ? el.duration
            : entry.duration || seg?.duration || latestActiveDurationRef.current;

        if (Number.isFinite(el.duration) && el.duration > 0.5) {
          entry.duration = el.duration;
          setMeasuredDurations((prev) =>
            prev[activeScene.id] && Math.abs(prev[activeScene.id] - el.duration) < 0.05
              ? prev
              : { ...prev, [activeScene.id]: el.duration }
          );
        }

        const sceneDurForSeek = seg?.duration ?? latestActiveDurationRef.current;
        const targetAudioSec = computeSeekAudioTime(requestedOffset, sceneDurForSeek, realDuration);
        try {
          if (Math.abs(el.currentTime - targetAudioSec) > 0.08) {
            el.currentTime = targetAudioSec;
          }
        } catch {
          // ignore if seeking near boundary
        }

        // Sync subtitle & progress strictly from audio.currentTime and audio.duration
        el.ontimeupdate = () => {
          if (myToken !== playbackTokenRef.current || isPointerDraggingRef.current) return;
          const curSeg = latestSegmentsRef.current[activeIndex];
          const curDur =
            Number.isFinite(el.duration) && el.duration > 0.2 ? el.duration : realDuration;
          if (curSeg && curDur > 0.2) {
            const clampedOffset = Math.min(
              curSeg.duration - 0.02,
              Math.max(0, (el.currentTime / curDur) * curSeg.duration)
            );
            setElapsed(curSeg.start + clampedOffset);
          }
        };

        // Rule 3: Advance to next scene ONLY inside audio.onended
        el.onended = () => {
          if (myToken !== playbackTokenRef.current || !isPlayingRef.current) return;
          const segs = latestSegmentsRef.current;
          const nextIdx = activeIndex + 1;
          if (nextIdx < segs.length) {
            desiredSeekOffsetRef.current = 0;
            setElapsed(segs[nextIdx].start);
            setPlaybackNonce((n) => n + 1);
          } else {
            const endTime = segs[segs.length - 1]?.end ?? totalDuration;
            stopAndReleaseAudio();
            setElapsed(endTime);
            setIsPlaying(false);
            setAudioStatus('ready');
          }
        };

        el.play()
          .then(() => {
            if (myToken !== playbackTokenRef.current || !isPlayingRef.current) {
              el.pause();
              return;
            }
            setAudioStatus('playing');
            setAudioNotice(`Đang phát thuyết minh tiếng Việt — phần ${activeIndex + 1}/${safeScenes.length}.`);
            prefetchUpcomingScenes(activeIndex, myToken);
          })
          .catch(() => {
            if (myToken !== playbackTokenRef.current) return;
            setAudioStatus('fallback');
            setAudioNotice('Nhấn "Phát bài giảng" để trình duyệt cho phép phát âm thanh.');
          });
      };

      el.onerror = () => {
        if (myToken !== playbackTokenRef.current) return;
        failedKeysRef.current.add(cacheKey);
        speakBrowserFallback(cleanNarration, myToken, activeIndex);
      };

      // Rule 2: Wait for canplay / loadedmetadata before starting audio & timer
      el.oncanplay = handleReadyAndPlay;
      el.onloadedmetadata = () => {
        if (myToken !== playbackTokenRef.current) return;
        if (el.readyState >= 2) {
          handleReadyAndPlay();
        }
      };

      setAudioStatus('loading');
      el.src = entry.blobUrl;
      el.load();

      if (el.readyState >= 2) {
        handleReadyAndPlay();
      }
    };

    const cached = audioCacheRef.current.get(cacheKey);
    if (cached) {
      attachAndPlayEntry(cached);
      return;
    }

    if (failedKeysRef.current.has(cacheKey)) {
      speakBrowserFallback(cleanNarration, myToken, activeIndex);
      return;
    }

    setAudioStatus('loading');
    setAudioNotice(`Đang tải giọng đọc tiếng Việt cho phần ${activeIndex + 1}...`);

    fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        text: cleanNarration,
      }),
    })
      .then(async (resp) => {
        const contentType = (resp.headers.get('content-type') || '').toLowerCase();
        if (!resp.ok || !contentType.startsWith('audio/')) {
          const errData = await resp.json().catch(() => ({}));
          throw new Error(errData?.error || 'Không thể tải giọng đọc tiếng Việt.');
        }
        const mp3Blob = await resp.blob();
        if (mp3Blob.size === 0) {
          throw new Error('Dữ liệu âm thanh trống.');
        }
        // Rule 1: Ignore stale response if token changed while awaiting fetch/blob
        if (myToken !== playbackTokenRef.current || !mountedRef.current || !isPlayingRef.current) {
          return;
        }
        const entry: CachedAudioEntry = {
          blobUrl: URL.createObjectURL(mp3Blob),
          duration: null,
        };
        audioCacheRef.current.set(cacheKey, entry);
        attachAndPlayEntry(entry);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        if (myToken !== playbackTokenRef.current || !mountedRef.current || !isPlayingRef.current) {
          return;
        }
        failedKeysRef.current.add(cacheKey);
        speakBrowserFallback(cleanNarration, myToken, activeIndex);
      });
  }, [
    isPlaying,
    narrationEnabled,
    activeIndex,
    activeScene,
    safeScenes.length,
    playbackNonce,
    scrubPreviewElapsed !== null,
    getSceneAudioKey,
    stopAndReleaseAudio,
    prefetchUpcomingScenes,
    speakBrowserFallback,
    totalDuration,
  ]);

  // Rule 2 & Rule 3: Visual progress/subtitle clock ONLY runs when audio is ready & playing
  // (or when narration is muted / silent fallback mode). Never auto-advances past scene end when audio is active!
  useEffect(() => {
    if (!isPlaying || scrubPreviewElapsed !== null || totalDuration <= 0) return;

    let lastTs = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.25, (now - lastTs) / 1000) * playbackRate;
      lastTs = now;

      const el = audioRef.current;
      const segs = latestSegmentsRef.current;
      const seg = segs[activeIndex];

      if (narrationEnabled) {
        // Only sync/advance while the HTMLAudioElement is genuinely loaded & playing
        if (
          audioStatusRef.current === 'playing' &&
          el &&
          !el.paused &&
          !el.ended &&
          el.readyState >= 2 &&
          Number.isFinite(el.duration) &&
          el.duration > 0.2 &&
          seg
        ) {
          const clampedOffset = Math.min(
            seg.duration - 0.02,
            Math.max(0, (el.currentTime / el.duration) * seg.duration)
          );
          setElapsed(seg.start + clampedOffset);
        } else if (audioStatusRef.current === 'fallback') {
          // Silent fallback (no audio track): advance cleanly across scene
          setElapsed((prev) => {
            const next = prev + dt;
            const endTotal = segs[segs.length - 1]?.end ?? totalDuration;
            if (next >= endTotal) {
              setIsPlaying(false);
              return endTotal;
            }
            return next;
          });
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      // Narration muted: advance smoothly via RAF timer
      setElapsed((prev) => {
        const next = prev + dt;
        const endTotal = segs[segs.length - 1]?.end ?? totalDuration;
        if (next >= endTotal) {
          setIsPlaying(false);
          return endTotal;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, scrubPreviewElapsed !== null, playbackRate, narrationEnabled, activeIndex, totalDuration]);

  // Draw bright, colorful, visual lesson slide onto 960x540 Canvas (zero overlapping subtitles)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeScene) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const palette = pickScenePalette(activeIndex);
    const illustrationKind = resolveVideoIllustrationKind(activeScene, lessonTitle, subject);
    const cleanTitle = cleanStudentText(activeScene.title);
    const cleanHeadline = cleanStudentText(activeScene.visualHeadline);
    const cleanPoints = activeScene.visualPoints.map((pt) => cleanStudentText(pt));

    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, palette.bgStart);
    bgGrad.addColorStop(1, palette.bgEnd);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.beginPath();
    ctx.arc(w - 90, 60, 140, 0, Math.PI * 2);
    ctx.fillStyle = palette.blobA;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(110, h - 70, 120, 0, Math.PI * 2);
    ctx.fillStyle = palette.blobB;
    ctx.fill();

    roundRectPath(ctx, 36, 26, w - 72, 44, 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(58, 48, 6, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.fill();

    ctx.fillStyle = palette.badgeText;
    ctx.font = '700 13.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Phần ${activeIndex + 1}/${safeScenes.length}  ·  ${cleanTitle}`, 74, 53);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    const afterTitleY = wrapCanvasText(ctx, cleanHeadline, 40, 114, w - 80, 34);

    const leftW = 476;
    let bulletY = afterTitleY + 26;
    cleanPoints.slice(0, 4).forEach((pt, idx) => {
      const revealThreshold = idx * 0.16;
      const alpha = localProgress >= revealThreshold || !isPlaying ? 1 : 0.35;
      ctx.save();
      ctx.globalAlpha = alpha;

      ctx.font = '500 15px "DM Sans", sans-serif';
      const estLines = Math.max(1, Math.ceil(ctx.measureText(pt).width / (leftW - 60)));
      const cardH = Math.max(54, estLines * 24 + 22);
      roundRectPath(ctx, 40, bulletY - 12, leftW, cardH, 12);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(66, bulletY + cardH / 2 - 12, 13, 0, Math.PI * 2);
      ctx.fillStyle = palette.accent;
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(idx + 1), 66, bulletY + cardH / 2 - 8);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#1E293B';
      ctx.font = '500 15px "DM Sans", sans-serif';
      wrapCanvasText(ctx, pt, 88, bulletY + 14, leftW - 60, 24);

      bulletY += cardH + 14;
      ctx.restore();
    });

    const illX = 544;
    const illY = afterTitleY + 14;
    const illW = w - illX - 40;
    const illH = Math.max(250, Math.min(318, h - illY - 40));
    drawSceneIllustration(ctx, illustrationKind, illX, illY, illW, illH, palette, localProgress);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.fillRect(0, h - 6, w, 6);
    if (localProgress > 0.005) {
      ctx.fillStyle = palette.progressBar;
      ctx.fillRect(0, h - 6, Math.max(8, w * localProgress), 6);
    }
  }, [activeScene, activeIndex, safeScenes.length, localProgress, isPlaying, lessonTitle, subject]);

  // Rule 1: Switch scene cleanly -> invalidate token, abort pending TTS, release audio element
  const jumpToScene = (index: number) => {
    const seg = segments[index];
    if (!seg) return;
    if (scrubDebounceTimerRef.current) {
      clearTimeout(scrubDebounceTimerRef.current);
      scrubDebounceTimerRef.current = null;
    }
    isPointerDraggingRef.current = false;
    setScrubPreviewElapsed(null);
    stopAndReleaseAudio();
    desiredSeekOffsetRef.current = 0;
    setElapsed(seg.start);
    if (isPlayingRef.current) {
      setAudioStatus('loading');
      setPlaybackNonce((n) => n + 1);
    }
  };

  // Rule 1: Pause stops & releases audio completely; Play resumes from saved offset
  const handleTogglePlay = () => {
    if (isPlaying) {
      const curLoc = locateSceneAtTime(segments, elapsed);
      desiredSeekOffsetRef.current = curLoc.localOffset;
      stopAndReleaseAudio();
      setIsPlaying(false);
      setAudioStatus((prev) => (prev === 'fallback' ? prev : 'ready'));
      return;
    }

    if (elapsed >= totalDuration - 0.1) {
      setElapsed(0);
      desiredSeekOffsetRef.current = 0;
    } else {
      const curLoc = locateSceneAtTime(segments, elapsed);
      desiredSeekOffsetRef.current = curLoc.localOffset;
    }
    setIsPlaying(true);
    setPlaybackNonce((n) => n + 1);
  };

  // Rule 4: Dragging slider ONLY updates UI preview; audio starts only on commit/mouseUp/touchEnd
  const commitScrub = useCallback(
    (rawTarget: number) => {
      if (scrubDebounceTimerRef.current) {
        clearTimeout(scrubDebounceTimerRef.current);
        scrubDebounceTimerRef.current = null;
      }
      isPointerDraggingRef.current = false;
      const clamped = Math.min(totalDuration, Math.max(0, rawTarget));
      const targetLoc = locateSceneAtTime(latestSegmentsRef.current, clamped);

      stopAndReleaseAudio();
      desiredSeekOffsetRef.current = targetLoc.localOffset;
      setScrubPreviewElapsed(null);
      setElapsed(clamped);

      if (isPlayingRef.current && narrationEnabled) {
        setAudioStatus('loading');
        setPlaybackNonce((n) => n + 1);
      }
    },
    [totalDuration, narrationEnabled, stopAndReleaseAudio]
  );

  const handleScrubCommitEvent = useCallback(
    (currentInputValue?: number) => {
      if (!isPointerDraggingRef.current && scrubPreviewElapsed === null) return;
      const finalVal =
        typeof currentInputValue === 'number' && Number.isFinite(currentInputValue)
          ? currentInputValue
          : latestScrubValueRef.current;
      commitScrub(finalVal);
    },
    [commitScrub, scrubPreviewElapsed]
  );

  const handleScrubStart = () => {
    if (scrubDebounceTimerRef.current) {
      clearTimeout(scrubDebounceTimerRef.current);
      scrubDebounceTimerRef.current = null;
    }
    isPointerDraggingRef.current = true;
    latestScrubValueRef.current = elapsed;
    stopAndReleaseAudio();
    setScrubPreviewElapsed(elapsed);
  };

  useEffect(() => {
    if (scrubPreviewElapsed === null) return;
    const handleWindowRelease = () => {
      if (isPointerDraggingRef.current) {
        commitScrub(latestScrubValueRef.current);
      }
    };
    window.addEventListener('mouseup', handleWindowRelease);
    window.addEventListener('touchend', handleWindowRelease);
    return () => {
      window.removeEventListener('mouseup', handleWindowRelease);
      window.removeEventListener('touchend', handleWindowRelease);
    };
  }, [scrubPreviewElapsed !== null, commitScrub]);

  const handleScrubMove = (newValue: number) => {
    const clamped = Math.min(totalDuration, Math.max(0, newValue));
    latestScrubValueRef.current = clamped;
    setScrubPreviewElapsed(clamped);

    // If changed via keyboard or programmatic fill without mouse drag, debounce before committing audio
    if (!isPointerDraggingRef.current) {
      stopAndReleaseAudio();
      if (scrubDebounceTimerRef.current) clearTimeout(scrubDebounceTimerRef.current);
      scrubDebounceTimerRef.current = setTimeout(() => {
        commitScrub(latestScrubValueRef.current);
      }, 220);
    }
  };

  const formatTime = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  const subtitleCues = useMemo(
    () => (activeScene ? splitNarrationIntoCues(activeScene.narrationText, 13) : []),
    [activeScene]
  );
  const activeCueInfo = useMemo(
    () => getActiveCue(subtitleCues, localProgress),
    [subtitleCues, localProgress]
  );
  const takeaway = useMemo(
    () => (activeScene ? formatStudentTakeaway(activeScene, lessonTitle) : null),
    [activeScene, lessonTitle]
  );

  return (
    <section
      aria-labelledby="explainer-video-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h3 id="explainer-video-heading" className="font-display text-lg font-bold text-slate-900">
            Video minh họa bài học
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {lessonTitle} · Thời lượng{' '}
            <span className="tabular-nums">{formatTime(totalDuration)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !narrationEnabled;
              setNarrationEnabled(next);
              if (!next) {
                stopAndReleaseAudio();
                setAudioStatus('ready');
                setAudioNotice('Đã tắt giọng đọc — em vẫn có thể xem hình minh họa và phụ đề.');
              } else if (isPlaying) {
                const curLoc = locateSceneAtTime(segments, elapsed);
                desiredSeekOffsetRef.current = curLoc.localOffset;
                setPlaybackNonce((n) => n + 1);
              }
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              narrationEnabled
                ? 'bg-sky-50 border-sky-200 text-sky-800'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            {narrationEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span>{narrationEnabled ? 'Đang bật giọng đọc' : 'Đang tắt giọng đọc'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSubtitles((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              showSubtitles
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <Captions className="w-3.5 h-3.5" />
            <span>{showSubtitles ? 'Phụ đề: Bật' : 'Phụ đề: Tắt'}</span>
          </button>

          <select
            aria-label="Tốc độ phát video"
            value={playbackRate}
            onChange={(e) => setPlaybackRate(Number(e.target.value) as 1 | 1.25 | 1.5)}
            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700"
          >
            <option value={1}>Tốc độ 1.0x</option>
            <option value={1.25}>Tốc độ 1.25x</option>
            <option value={1.5}>Tốc độ 1.5x</option>
          </select>
        </div>
      </div>

      {/* Friendly Vietnamese voice status strip */}
      <div
        role="status"
        className={`px-3.5 py-2 rounded-lg text-xs flex items-center gap-2 border ${
          audioStatus === 'fallback'
            ? 'bg-amber-50/70 border-amber-200 text-amber-900'
            : 'bg-sky-50/70 border-sky-100 text-sky-900'
        }`}
      >
        {audioStatus === 'loading' ? (
          <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin shrink-0" />
        ) : (
          <Sparkles
            className={`w-3.5 h-3.5 shrink-0 ${
              audioStatus === 'fallback' ? 'text-amber-600' : 'text-sky-600'
            }`}
          />
        )}
        <span>{audioNotice}</span>
      </div>

      {/* Bright 16:9 Canvas Stage + Clean Single-Cue Subtitle Bar Below */}
      <div className="space-y-2.5">
        <div className="relative rounded-xl overflow-hidden border border-sky-200/80 shadow-sm bg-sky-50">
          <canvas
            ref={canvasRef}
            width={960}
            height={540}
            data-testid="explainer-video-canvas"
            className="w-full aspect-video block"
          />
        </div>

        {showSubtitles && activeCueInfo.cue && (
          <div
            data-testid="video-subtitle-bar"
            aria-live="polite"
            className="bg-slate-900/95 text-white rounded-xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4 min-h-[52px]"
          >
            <p className="text-sm sm:text-[15px] font-medium leading-snug text-center flex-1 text-balance">
              {activeCueInfo.cue}
            </p>
            {subtitleCues.length > 1 && (
              <span className="text-[11px] font-semibold tabular-nums text-sky-300 shrink-0">
                {activeCueInfo.index + 1}/{subtitleCues.length}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Playback Controls & Scrubber */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Tạm dừng video' : 'Phát video minh họa'}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Tạm dừng' : 'Phát bài giảng'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (scrubDebounceTimerRef.current) {
                clearTimeout(scrubDebounceTimerRef.current);
                scrubDebounceTimerRef.current = null;
              }
              isPointerDraggingRef.current = false;
              setScrubPreviewElapsed(null);
              stopAndReleaseAudio();
              setIsPlaying(false);
              desiredSeekOffsetRef.current = 0;
              setElapsed(0);
              setAudioStatus('ready');
            }}
            aria-label="Phát lại từ đầu"
            className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <input
            type="range"
            aria-label="Thanh tua thời lượng video"
            min={0}
            max={Math.max(1, totalDuration)}
            step={0.1}
            value={Math.min(totalDuration, displayElapsed)}
            onMouseDown={handleScrubStart}
            onTouchStart={handleScrubStart}
            onMouseUp={(e) => handleScrubCommitEvent(Number(e.currentTarget.value))}
            onTouchEnd={(e) => handleScrubCommitEvent(Number(e.currentTarget.value))}
            onChange={(e) => handleScrubMove(Number(e.target.value))}
            className="flex-1 accent-sky-600 cursor-pointer"
          />

          <span className="text-xs font-semibold tabular-nums text-slate-600 shrink-0">
            {formatTime(displayElapsed)} / {formatTime(totalDuration)}
          </span>
        </div>

        {/* Chapter Jump Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {safeScenes.map((scene, idx) => {
            const isCurrent = idx === activeIndex;
            const segDur = segments[idx]?.duration ?? scene.durationSeconds;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => jumpToScene(idx)}
                className={`p-3 text-left rounded-lg border transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-sky-50 border-sky-300 text-sky-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <p className="text-xs font-semibold truncate">{cleanStudentText(scene.title)}</p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {Math.round(segDur)} giây
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Scene Easy-Read Summary & Key Takeaway */}
        {activeScene && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-sky-800">
                  Lời giảng &amp; ý chính phần {activeIndex + 1}/{safeScenes.length}
                </p>
                <span className="text-[11px] font-medium text-slate-500">
                  {cleanStudentText(activeScene.visualHeadline)}
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {cleanStudentText(activeScene.narrationText)}
              </p>
            </div>

            {takeaway && takeaway.bullets.length > 0 && (
              <div className="lg:col-span-5 bg-amber-50/80 border border-amber-200 border-l-4 border-l-amber-500 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-amber-900">
                  <Lightbulb className="w-4 h-4 shrink-0 text-amber-600" />
                  <p className="text-xs font-bold">{takeaway.heading}</p>
                </div>
                <ul className="space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  {takeaway.bullets.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
