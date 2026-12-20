import { VideoScene } from '../types/lesson';

export type VideoIllustrationKind =
  | 'graphics_compare'
  | 'graphics_layers'
  | 'graphics_tools'
  | 'math_graph'
  | 'science_nature'
  | 'chemistry_lab'
  | 'literature_story'
  | 'history_timeline'
  | 'geography_globe'
  | 'language_dialogue'
  | 'general_mindmap';

export interface ScenePalette {
  bgStart: string;
  bgEnd: string;
  blobA: string;
  blobB: string;
  accent: string;
  accentSoft: string;
  accentDark: string;
  badgeBg: string;
  badgeText: string;
  progressBar: string;
}

export const BRIGHT_SCENE_PALETTES: ScenePalette[] = [
  {
    bgStart: '#F0F9FF',
    bgEnd: '#E0F2FE',
    blobA: 'rgba(186, 230, 253, 0.75)',
    blobB: 'rgba(253, 230, 138, 0.45)',
    accent: '#0284C7',
    accentSoft: '#E0F2FE',
    accentDark: '#0C4A6E',
    badgeBg: '#FFFFFF',
    badgeText: '#0369A1',
    progressBar: '#0284C7',
  },
  {
    bgStart: '#ECFDF5',
    bgEnd: '#F0FDFA',
    blobA: 'rgba(167, 243, 208, 0.7)',
    blobB: 'rgba(186, 230, 253, 0.5)',
    accent: '#059669',
    accentSoft: '#D1FAE5',
    accentDark: '#064E3B',
    badgeBg: '#FFFFFF',
    badgeText: '#047857',
    progressBar: '#059669',
  },
  {
    bgStart: '#FFFBEB',
    bgEnd: '#FEF3C7',
    blobA: 'rgba(253, 230, 138, 0.65)',
    blobB: 'rgba(254, 215, 170, 0.55)',
    accent: '#D97706',
    accentSoft: '#FEF3C7',
    accentDark: '#78350F',
    badgeBg: '#FFFFFF',
    badgeText: '#B45309',
    progressBar: '#D97706',
  },
  {
    bgStart: '#F5F3FF',
    bgEnd: '#EEF2FF',
    blobA: 'rgba(221, 214, 254, 0.65)',
    blobB: 'rgba(167, 243, 208, 0.4)',
    accent: '#4F46E5',
    accentSoft: '#E0E7FF',
    accentDark: '#312E81',
    badgeBg: '#FFFFFF',
    badgeText: '#4338CA',
    progressBar: '#4F46E5',
  },
];

export function pickScenePalette(sceneIndex: number): ScenePalette {
  const safeIdx = Math.abs(Math.floor(sceneIndex)) % BRIGHT_SCENE_PALETTES.length;
  return BRIGHT_SCENE_PALETTES[safeIdx];
}

function normalizeVi(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

/**
 * Selects a bright, lesson-relevant visual illustration purely from the scene's
 * title, headline, points, narration, lesson title, and subject — ensuring the
 * video always depicts the actual topic instead of generic code lines.
 */
export function resolveVideoIllustrationKind(
  scene: Pick<VideoScene, 'title' | 'visualHeadline' | 'visualPoints' | 'narrationText'>,
  lessonTitle: string = '',
  subject: string = ''
): VideoIllustrationKind {
  const sceneBlob = normalizeVi(
    `${scene.title} ${scene.visualHeadline} ${(scene.visualPoints || []).join(' ')} ${scene.narrationText}`
  );
  const fullBlob = normalizeVi(`${subject} ${lessonTitle} ${sceneBlob}`);

  // Specific graphic design sub-topics (highest specificity)
  if (
    (sceneBlob.includes('bitmap') && sceneBlob.includes('vect')) ||
    sceneBlob.includes('diem anh') ||
    sceneBlob.includes('vo hinh') ||
    sceneBlob.includes('vo hat')
  ) {
    return 'graphics_compare';
  }
  if (
    sceneBlob.includes('quoc ki') ||
    sceneBlob.includes('thu tu lop') ||
    sceneBlob.includes('lop duoi') ||
    sceneBlob.includes('lop tren') ||
    sceneBlob.includes('ngoi sao')
  ) {
    return 'graphics_layers';
  }
  if (
    sceneBlob.includes('inkscape') ||
    sceneBlob.includes('thiet ke do hoa') ||
    sceneBlob.includes('hop cong cu') ||
    sceneBlob.includes('bang mau') ||
    sceneBlob.includes('to mau')
  ) {
    return 'graphics_tools';
  }

  // Subject-aligned illustrations
  if (
    fullBlob.includes('hoa hoc') ||
    sceneBlob.includes('phan ung') ||
    sceneBlob.includes('oxi hoa') ||
    sceneBlob.includes('axit') ||
    sceneBlob.includes('dung dich') ||
    sceneBlob.includes('nguyen tu') ||
    sceneBlob.includes('phan tu')
  ) {
    return 'chemistry_lab';
  }
  if (
    fullBlob.includes('sinh hoc') ||
    sceneBlob.includes('te bao') ||
    sceneBlob.includes('thuc vat') ||
    sceneBlob.includes('quang hop') ||
    sceneBlob.includes('he sinh thai') ||
    sceneBlob.includes('moi truong')
  ) {
    return 'science_nature';
  }
  if (
    fullBlob.includes('toan') ||
    fullBlob.includes('vat ly') ||
    sceneBlob.includes('ham so') ||
    sceneBlob.includes('do thi') ||
    sceneBlob.includes('phuong trinh') ||
    sceneBlob.includes('dinh luat') ||
    sceneBlob.includes('chuyen dong') ||
    sceneBlob.includes('vecto') ||
    sceneBlob.includes('hinh hoc')
  ) {
    return 'math_graph';
  }
  if (
    fullBlob.includes('dia ly') ||
    sceneBlob.includes('ban do') ||
    sceneBlob.includes('khi hau') ||
    sceneBlob.includes('atlat') ||
    sceneBlob.includes('dia cau') ||
    sceneBlob.includes('vung kinh te')
  ) {
    return 'geography_globe';
  }
  if (
    fullBlob.includes('lich su') ||
    sceneBlob.includes('cach mang') ||
    sceneBlob.includes('khang chien') ||
    sceneBlob.includes('su kien') ||
    sceneBlob.includes('trieu dai') ||
    sceneBlob.includes('nam 1945')
  ) {
    return 'history_timeline';
  }
  if (
    fullBlob.includes('tieng anh') ||
    fullBlob.includes('ngoai ngu') ||
    sceneBlob.includes('reading') ||
    sceneBlob.includes('speaking') ||
    sceneBlob.includes('listening') ||
    sceneBlob.includes('vocabulary') ||
    sceneBlob.includes('giao tiep')
  ) {
    return 'language_dialogue';
  }
  if (
    fullBlob.includes('ngu van') ||
    fullBlob.includes('van hoc') ||
    sceneBlob.includes('nhan vat') ||
    sceneBlob.includes('tac pham') ||
    sceneBlob.includes('doan tho') ||
    sceneBlob.includes('tu su') ||
    sceneBlob.includes('van ban')
  ) {
    return 'literature_story';
  }

  return 'general_mindmap';
}

export function cleanStudentText(text: string): string {
  return text
    .replace(/\bZ-order\b/gi, 'thứ tự lớp')
    .replace(/\bWeb Speech API\b/gi, 'giọng đọc tự động')
    .replace(/\bvi-VN\b/gi, 'tiếng Việt')
    .trim();
}

/**
 * Splits a Vietnamese narration paragraph into short, easy-to-read subtitle cues
 * so the video player shows only 1 concise phrase at a time instead of a wall of text.
 */
export function splitNarrationIntoCues(text: string, maxWords: number = 13): string[] {
  const cleaned = cleanStudentText(text).replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const safeMax = Math.max(6, Math.min(20, maxWords));
  const rawSentences = cleaned
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const cues: string[] = [];

  const pushChunkedByWords = (clause: string) => {
    const words = clause.split(/\s+/).filter(Boolean);
    if (words.length === 0) return;
    if (words.length <= safeMax) {
      cues.push(words.join(' '));
      return;
    }
    // Distribute words evenly across chunks so the final cue isn't a tiny orphan
    const chunkCount = Math.ceil(words.length / safeMax);
    const targetSize = Math.ceil(words.length / chunkCount);
    for (let i = 0; i < words.length; i += targetSize) {
      cues.push(words.slice(i, i + targetSize).join(' '));
    }
  };

  for (const sentence of rawSentences) {
    const sentenceWords = sentence.split(/\s+/).filter(Boolean);
    if (sentenceWords.length <= safeMax) {
      cues.push(sentence);
      continue;
    }

    // Prefer natural pauses (semicolon, colon, comma) before splitting by word count
    const clauses = sentence
      .split(/(?<=[;:,])\s+/)
      .map((c) => c.trim())
      .filter(Boolean);

    let buffer = '';
    for (const clause of clauses) {
      const candidate = buffer ? `${buffer} ${clause}` : clause;
      const candCount = candidate.split(/\s+/).filter(Boolean).length;
      if (candCount <= safeMax) {
        buffer = candidate;
      } else {
        if (buffer) cues.push(buffer);
        buffer = '';
        if (clause.split(/\s+/).filter(Boolean).length <= safeMax) {
          buffer = clause;
        } else {
          pushChunkedByWords(clause);
        }
      }
    }
    if (buffer) cues.push(buffer);
  }

  return cues.map((cue) => cue.replace(/[,;:]\s*$/, '').trim()).filter(Boolean);
}

/**
 * Selects the single active subtitle cue for a given normalized progress [0..1],
 * weighted by cue character length so spoken pacing matches the displayed cue naturally.
 */
export function getActiveCue(
  cues: string[],
  progress: number
): { index: number; cue: string } {
  if (cues.length === 0) return { index: 0, cue: '' };
  if (cues.length === 1) return { index: 0, cue: cues[0] };

  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  if (clamped <= 0) return { index: 0, cue: cues[0] };
  if (clamped >= 1) return { index: cues.length - 1, cue: cues[cues.length - 1] };

  const weights = cues.map((c) => Math.max(6, c.length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const target = clamped * totalWeight;

  let acc = 0;
  for (let i = 0; i < cues.length; i++) {
    acc += weights[i];
    if (target <= acc) {
      return { index: i, cue: cues[i] };
    }
  }
  return { index: cues.length - 1, cue: cues[cues.length - 1] };
}

/**
 * Detects whether a snippet looks like raw programming code rather than
 * student-friendly takeaway notes / real-world examples.
 */
export function isCodeLikeSnippet(text?: string): boolean {
  if (!text) return false;
  const trimmed = text.trim();
  if (!trimmed) return false;

  const codeSignals = [
    /^>>>\s+/m,
    /^\s*(print|input|def|class|import|from|return|console\.log|function|const|let|var)\s*[\(\w]/m,
    /^\s*#\s+[A-Za-z]/m,
    /\b(print|input|eval|exec|parseInt)\s*\(/i,
    /[{};]\s*$/m,
    /==|!=|<=|>=|\*\*/,
  ];
  return codeSignals.some((rx) => rx.test(trimmed));
}

export interface StudentTakeaway {
  heading: string;
  bullets: string[];
}

/**
 * Returns clean, lesson-grounded key takeaways & real-world examples for the active video scene.
 * Automatically filters out raw code lines so every subject stays approachable for students.
 */
export function formatStudentTakeaway(
  scene: Pick<VideoScene, 'title' | 'visualHeadline' | 'visualPoints' | 'narrationText' | 'codeSnippet'>,
  lessonTitle: string = ''
): StudentTakeaway {
  const rawNote = scene.codeSnippet ? cleanStudentText(scene.codeSnippet) : '';

  if (rawNote && !isCodeLikeSnippet(rawNote)) {
    const lines = rawNote
      .split(/\n+/)
      .map((line) => line.replace(/^[•\-*+]\s*/, '').trim())
      .filter(Boolean);

    if (lines.length >= 2 && /:$/.test(lines[0])) {
      return {
        heading: lines[0].replace(/:$/, ''),
        bullets: lines.slice(1, 4),
      };
    }
    if (lines.length >= 1) {
      return {
        heading: 'Ghi nhớ & Ví dụ thực tế',
        bullets: lines.slice(0, 4),
      };
    }
  }

  // Fallback for missing or code-only snippets: derive crisp takeaways from the lesson scene itself
  const visualBullets = (scene.visualPoints || [])
    .map((pt) => cleanStudentText(pt))
    .filter((pt) => pt && !isCodeLikeSnippet(pt))
    .slice(0, 3);

  if (visualBullets.length > 0) {
    return {
      heading: 'Điểm chính cần ghi nhớ',
      bullets: visualBullets,
    };
  }

  const cueFallback = splitNarrationIntoCues(scene.narrationText, 16).slice(0, 2);
  if (cueFallback.length > 0) {
    return {
      heading: 'Ý chính bài giảng',
      bullets: cueFallback,
    };
  }

  return {
    heading: 'Ghi nhớ bài học',
    bullets: [`Nắm vững nội dung trọng tâm của "${lessonTitle || scene.title}".`],
  };
}

