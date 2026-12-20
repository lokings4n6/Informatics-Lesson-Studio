import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { drawSceneIllustration, roundRectPath } from '../utils/videoCanvasDraw';


interface ExplainerPlayerProps {
  scenes: VideoScene[];
  lessonTitle: string;
  subject?: string;
}

type VoiceOption = {
  id: 'Kore' | 'Zephyr' | 'Charon' | 'Puck';
  label: string;
};

const VIETNAMESE_VOICE_OPTIONS: VoiceOption[] = [
  { id: 'Kore', label: 'Cô giáo · Ấm áp' },
  { id: 'Zephyr', label: 'Cô giáo · Tươi sáng' },
  { id: 'Charon', label: 'Thầy giáo · Trầm ấm' },
  { id: 'Puck', label: 'Thầy giáo · Năng động' },
];

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
    setTimeout(() => ctx.close().catch(() => {}), 350);
  } catch {
    // Audio unavailable or blocked
  }
}

function base64ToAudioBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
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
  const totalDuration = useMemo(
    () => safeScenes.reduce((acc, s) => acc + Math.max(6, s.durationSeconds || 10), 0),
    [safeScenes]
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption['id']>('Kore');
  const [audioProgress, setAudioProgress] = useState<number | null>(null);
  const [audioStatus, setAudioStatus] = useState<'ready' | 'loading' | 'playing' | 'fallback'>(
    'ready'
  );
  const [audioNotice, setAudioNotice] = useState<string>(
    'Đã tích hợp giọng đọc tiếng Việt tự nhiên — nhấn Phát bài giảng để lắng nghe.'
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const fetchAbortRef = useRef<AbortController | null>(null);
  const activeAudioKeyRef = useRef<string | null>(null);

  // Clean up object URLs & active audio on unmount
  useEffect(() => {
    return () => {
      fetchAbortRef.current?.abort();
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.src = '';
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      audioCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      audioCacheRef.current.clear();
    };
  }, []);

  // Sync playback rate with active HTMLAudioElement
  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Compute active scene & local progress
  const { activeScene, activeIndex, sceneStart } = useMemo(() => {
    if (safeScenes.length === 0) {
      return { activeScene: null, activeIndex: 0, sceneStart: 0 };
    }
    let acc = 0;
    for (let i = 0; i < safeScenes.length; i++) {
      const dur = Math.max(6, safeScenes[i].durationSeconds || 10);
      if (elapsed < acc + dur || i === safeScenes.length - 1) {
        return { activeScene: safeScenes[i], activeIndex: i, sceneStart: acc };
      }
      acc += dur;
    }
    return { activeScene: safeScenes[0], activeIndex: 0, sceneStart: 0 };
  }, [safeScenes, elapsed]);

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying || totalDuration <= 0) return;
    let lastTs = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = ((now - lastTs) / 1000) * playbackRate;
      lastTs = now;
      setElapsed((prev) => {
        const next = prev + dt;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return totalDuration;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, playbackRate, totalDuration]);

  // Stop helper for both HTML audio and browser speech fallback
  const stopCurrentAudio = () => {
    fetchAbortRef.current?.abort();
    fetchAbortRef.current = null;
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setAudioProgress(null);
    activeAudioKeyRef.current = null;
  };

  // Fallback to browser voice if server voice generation fails
  const speakBrowserFallback = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const voices = window.speechSynthesis.getVoices();
      const viVoice = voices.find((v) => v.lang.toLowerCase().startsWith('vi'));
      if (viVoice) {
        try {
          window.speechSynthesis.cancel();
          const utt = new SpeechSynthesisUtterance(text);
          utt.lang = 'vi-VN';
          utt.voice = viVoice;
          utt.rate = playbackRate;
          window.speechSynthesis.speak(utt);
          setAudioStatus('playing');
          setAudioNotice('Đang phát bằng giọng đọc tiếng Việt của trình duyệt.');
          return;
        } catch {
          // continue to chime
        }
      }
    }
    setAudioStatus('fallback');
    setAudioNotice('Chưa tải được giọng đọc lúc này — em có thể theo dõi phụ đề đồng bộ bên dưới.');
    playGentleChime();
  };

  // Load & play real Vietnamese TTS audio whenever scene/voice/play state changes
  useEffect(() => {
    if (!isPlaying || !narrationEnabled || !activeScene) {
      stopCurrentAudio();
      if (!isPlaying) {
        setAudioStatus((prev) => (prev === 'fallback' ? prev : 'ready'));
      }
      return;
    }

    const cleanNarration = cleanStudentText(activeScene.narrationText);
    if (!cleanNarration) return;

    const cacheKey = `${selectedVoice}::${activeScene.id}::${cleanNarration}`;
    if (activeAudioKeyRef.current === cacheKey && audioElRef.current) {
      if (audioElRef.current.paused) {
        audioElRef.current.play().catch(() => {});
      }
      return;
    }

    stopCurrentAudio();
    activeAudioKeyRef.current = cacheKey;

    const startAudioFromUrl = (blobUrl: string) => {
      if (activeAudioKeyRef.current !== cacheKey) return;
      if (!audioElRef.current) {
        audioElRef.current = new Audio();
      }
      const el = audioElRef.current;
      el.src = blobUrl;
      el.playbackRate = playbackRate;
      el.ontimeupdate = () => {
        if (
          activeAudioKeyRef.current === cacheKey &&
          Number.isFinite(el.duration) &&
          el.duration > 0
        ) {
          setAudioProgress(Math.min(1, Math.max(0, el.currentTime / el.duration)));
        }
      };
      el.onended = () => {
        if (activeAudioKeyRef.current === cacheKey) {
          setAudioProgress(1);
          setAudioStatus('ready');
        }
      };
      el.onerror = () => {
        if (activeAudioKeyRef.current === cacheKey) {
          setAudioProgress(null);
          speakBrowserFallback(cleanNarration);
        }
      };
      el.play()
        .then(() => {
          if (activeAudioKeyRef.current === cacheKey) {
            setAudioStatus('playing');
            const voiceLabel =
              VIETNAMESE_VOICE_OPTIONS.find((v) => v.id === selectedVoice)?.label ||
              'Tiếng Việt';
            setAudioNotice(`Đang phát giọng đọc tiếng Việt (${voiceLabel}).`);
          }
        })
        .catch(() => {
          if (activeAudioKeyRef.current === cacheKey) {
            setAudioStatus('fallback');
            setAudioNotice('Nhấn "Phát bài giảng" để trình duyệt cho phép phát âm thanh.');
          }
        });
    };

    const cachedUrl = audioCacheRef.current.get(cacheKey);
    if (cachedUrl) {
      startAudioFromUrl(cachedUrl);
      return;
    }

    const controller = new AbortController();
    fetchAbortRef.current = controller;
    setAudioStatus('loading');
    setAudioNotice(`Đang chuẩn bị giọng đọc tiếng Việt cho phần ${activeIndex + 1}...`);

    fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        text: cleanNarration,
        voice: selectedVoice,
      }),
    })
      .then(async (resp) => {
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data?.audioBase64) {
          throw new Error(data?.error || 'Không thể tải giọng đọc tiếng Việt.');
        }
        const blobUrl = base64ToAudioBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
        audioCacheRef.current.set(cacheKey, blobUrl);
        startAudioFromUrl(blobUrl);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        if (activeAudioKeyRef.current === cacheKey) {
          speakBrowserFallback(cleanNarration);
        }
      });
  }, [isPlaying, narrationEnabled, activeScene, activeIndex, selectedVoice]);

  // Draw bright, colorful, visual lesson slide onto 960x540 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeScene) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const sceneDur = Math.max(6, activeScene.durationSeconds || 10);
    const localProgress = Math.min(1, Math.max(0, (elapsed - sceneStart) / sceneDur));
    const palette = pickScenePalette(activeIndex);
    const illustrationKind = resolveVideoIllustrationKind(activeScene, lessonTitle, subject);
    const cleanTitle = cleanStudentText(activeScene.title);
    const cleanHeadline = cleanStudentText(activeScene.visualHeadline);
    const cleanPoints = activeScene.visualPoints.map((pt) => cleanStudentText(pt));

    // Bright pastel gradient canvas backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, palette.bgStart);
    bgGrad.addColorStop(1, palette.bgEnd);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Soft decorative shapes in corners
    ctx.beginPath();
    ctx.arc(w - 90, 60, 140, 0, Math.PI * 2);
    ctx.fillStyle = palette.blobA;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(110, h - 70, 120, 0, Math.PI * 2);
    ctx.fillStyle = palette.blobB;
    ctx.fill();

    // Top Scene Badge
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
    ctx.fillText(
      `Phần ${activeIndex + 1}/${safeScenes.length}  ·  ${cleanTitle}`,
      74,
      53
    );

    // Main Headline
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    const afterTitleY = wrapCanvasText(ctx, cleanHeadline, 40, 114, w - 80, 34);

    // Left column: Clean visual points on soft white strips (plenty of vertical room now!)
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

    // Right column: Subject-aware bright visual illustration with full stage height
    const illX = 544;
    const illY = afterTitleY + 14;
    const illW = w - illX - 40;
    const illH = Math.max(250, Math.min(318, h - illY - 40));
    drawSceneIllustration(ctx, illustrationKind, illX, illY, illW, illH, palette, localProgress);

    // Subtle bottom edge progress bar (never overlaps any text!)
    ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
    ctx.fillRect(0, h - 6, w, 6);
    if (localProgress > 0.005) {
      ctx.fillStyle = palette.progressBar;
      ctx.fillRect(0, h - 6, Math.max(8, w * localProgress), 6);
    }
  }, [activeScene, activeIndex, safeScenes.length, elapsed, sceneStart, isPlaying, lessonTitle, subject]);

  const jumpToScene = (index: number) => {
    let target = 0;
    for (let i = 0; i < index; i++) {
      target += Math.max(6, safeScenes[i].durationSeconds || 10);
    }
    activeAudioKeyRef.current = null;
    setElapsed(target);
  };

  const handleTogglePlay = () => {
    if (elapsed >= totalDuration) {
      setElapsed(0);
      activeAudioKeyRef.current = null;
    }
    setIsPlaying((p) => !p);
  };

  const formatTime = (sec: number) => {
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  const activeSceneDur = activeScene ? Math.max(6, activeScene.durationSeconds || 10) : 10;
  const sceneLocalProgress = Math.min(1, Math.max(0, (elapsed - sceneStart) / activeSceneDur));
  const subtitleCues = useMemo(
    () => (activeScene ? splitNarrationIntoCues(activeScene.narrationText, 13) : []),
    [activeScene]
  );
  const effectiveCueProgress =
    isPlaying && audioStatus === 'playing' && audioProgress !== null
      ? audioProgress
      : sceneLocalProgress;
  const activeCueInfo = useMemo(
    () => getActiveCue(subtitleCues, effectiveCueProgress),
    [subtitleCues, effectiveCueProgress]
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
                stopCurrentAudio();
                setAudioStatus('ready');
                setAudioNotice('Đã tắt giọng đọc — em vẫn có thể xem hình minh họa và phụ đề.');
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

          <select
            aria-label="Chọn giọng đọc tiếng Việt"
            value={selectedVoice}
            onChange={(e) => {
              activeAudioKeyRef.current = null;
              setSelectedVoice(e.target.value as VoiceOption['id']);
            }}
            disabled={!narrationEnabled}
            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700 disabled:opacity-50"
          >
            {VIETNAMESE_VOICE_OPTIONS.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>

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
              setIsPlaying(false);
              stopCurrentAudio();
              setElapsed(0);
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
            step={0.5}
            value={elapsed}
            onChange={(e) => {
              activeAudioKeyRef.current = null;
              setElapsed(Number(e.target.value));
            }}
            className="flex-1 accent-sky-600 cursor-pointer"
          />

          <span className="text-xs font-semibold tabular-nums text-slate-600 shrink-0">
            {formatTime(elapsed)} / {formatTime(totalDuration)}
          </span>
        </div>

        {/* Chapter Jump Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {safeScenes.map((scene, idx) => {
            const isCurrent = idx === activeIndex;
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
                  {scene.durationSeconds} giây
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
