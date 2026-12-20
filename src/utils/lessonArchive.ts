import { GeneratedLessonBundle } from '../types/lesson';
import { sanitizePlainText } from './security';

export const ARCHIVE_STORAGE_KEY = 'ils_saved_lessons_v1';
export const ACTIVE_LESSON_ID_STORAGE_KEY = 'ils_active_lesson_id_v1';
export const LEGACY_ACTIVE_LESSON_KEY = 'eduplan_5512_active_lesson_v1';
export const PRE_SEEDED_IDS_STORAGE_KEY = 'ils_preseeded_lesson_ids_v1';
export const MAX_ARCHIVED_LESSONS = 50;

export interface SavedLessonRecord extends GeneratedLessonBundle {
  savedAt: string;
  isSample?: boolean;
}

export function isValidLessonBundle(value: unknown): value is GeneratedLessonBundle {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.id !== 'string' || !candidate.id.trim()) return false;
  if (!candidate.lessonPlan || typeof candidate.lessonPlan !== 'object') return false;
  const lp = candidate.lessonPlan as Record<string, unknown>;
  if (typeof lp.tenBaiHoc !== 'string' || !lp.tenBaiHoc.trim()) return false;
  if (!Array.isArray(lp.tienTrinhDayHoc)) return false;
  if (!candidate.student || typeof candidate.student !== 'object') return false;
  if (!candidate.teacher || typeof candidate.teacher !== 'object') return false;
  return true;
}

export function normalizeSavedArchive(raw: unknown): SavedLessonRecord[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const valid: SavedLessonRecord[] = [];

  for (const item of raw) {
    if (!isValidLessonBundle(item)) continue;
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    const rec = item as Partial<SavedLessonRecord>;
    valid.push({
      ...(item as GeneratedLessonBundle),
      savedAt:
        typeof rec.savedAt === 'string' && rec.savedAt.trim()
          ? rec.savedAt
          : item.createdAt || new Date().toISOString(),
      isSample: Boolean(rec.isSample),
    });
  }

  return valid
    .sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt))
    .slice(0, MAX_ARCHIVED_LESSONS);
}

export function upsertLessonInArchive(
  archive: SavedLessonRecord[],
  lesson: GeneratedLessonBundle,
  options?: { isSample?: boolean; nowIso?: string }
): SavedLessonRecord[] {
  const nowIso = options?.nowIso ?? new Date().toISOString();
  const existing = archive.find((item) => item.id === lesson.id);
  const record: SavedLessonRecord = {
    ...lesson,
    savedAt: nowIso,
    isSample: options?.isSample ?? existing?.isSample ?? false,
  };
  const rest = archive.filter((item) => item.id !== lesson.id);
  return [record, ...rest].slice(0, MAX_ARCHIVED_LESSONS);
}

export function renameLessonInArchive(
  archive: SavedLessonRecord[],
  id: string,
  newTitle: string
): SavedLessonRecord[] {
  const cleaned = sanitizePlainText(newTitle).slice(0, 140);
  if (!cleaned) return archive;
  return archive.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      lessonPlan: {
        ...item.lessonPlan,
        tenBaiHoc: cleaned,
      },
      savedAt: new Date().toISOString(),
    };
  });
}

export function duplicateLessonInArchive(
  archive: SavedLessonRecord[],
  id: string,
  newId?: string,
  nowIso?: string
): SavedLessonRecord[] {
  const target = archive.find((item) => item.id === id);
  if (!target) return archive;
  const stamp = nowIso ?? new Date().toISOString();
  const copyId = newId ?? `lesson-copy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const copyTitle = `${target.lessonPlan.tenBaiHoc} (Bản sao)`.slice(0, 140);
  const copy: SavedLessonRecord = {
    ...target,
    id: copyId,
    createdAt: stamp,
    savedAt: stamp,
    isSample: false,
    lessonPlan: {
      ...target.lessonPlan,
      tenBaiHoc: copyTitle,
    },
  };
  return [copy, ...archive].slice(0, MAX_ARCHIVED_LESSONS);
}

export function removeLessonFromArchive(
  archive: SavedLessonRecord[],
  id: string
): SavedLessonRecord[] {
  return archive.filter((item) => item.id !== id);
}

export function filterLessonsInArchive(
  archive: SavedLessonRecord[],
  query: string,
  gradeFilter: string
): SavedLessonRecord[] {
  const q = query.trim().toLowerCase();
  const normalizedGrade = gradeFilter.trim();

  return archive.filter((item) => {
    const lop = String(item.lessonPlan.lop || '').trim();
    if (normalizedGrade && normalizedGrade !== 'all') {
      if (normalizedGrade === 'other') {
        if (lop === '10' || lop === '11' || lop === '12') return false;
      } else if (!lop.includes(normalizedGrade)) {
        return false;
      }
    }

    if (!q) return true;
    const haystack = [
      item.lessonPlan.tenBaiHoc,
      item.lessonPlan.monHoc,
      item.lessonPlan.boSach,
      `lớp ${lop}`,
      item.sourceTitle,
      item.sourceType,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function getSourceTypeLabel(sourceType: GeneratedLessonBundle['sourceType']): string {
  switch (sourceType) {
    case 'pdf':
      return 'PDF';
    case 'docx':
      return 'Word';
    case 'image':
      return 'Hình ảnh';
    case 'link':
      return 'Liên kết';
    case 'text':
      return 'Văn bản';
    case 'sample':
    default:
      return 'Bài mẫu';
  }
}

export function parseImportedArchiveJson(jsonText: string): SavedLessonRecord[] {
  const parsed = JSON.parse(jsonText);
  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as any).lessons)
      ? (parsed as any).lessons
      : isValidLessonBundle(parsed)
        ? [parsed]
        : [];
  const normalized = normalizeSavedArchive(list).map((item) => ({
    ...item,
    sourceTitle: sanitizePlainText(item.sourceTitle || 'Học liệu nhập').slice(0, 120),
    lessonPlan: {
      ...item.lessonPlan,
      tenBaiHoc: sanitizePlainText(item.lessonPlan.tenBaiHoc).slice(0, 140),
    },
  }));
  if (normalized.length === 0) {
    throw new Error('Tệp JSON không chứa dữ liệu giáo án hợp lệ.');
  }
  return normalized;
}

export function loadArchiveFromStorage(): SavedLessonRecord[] {
  try {
    const raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);
    const current = raw ? normalizeSavedArchive(JSON.parse(raw)) : [];
    // Seamless one-time migration from the old single-lesson localStorage key
    if (current.length === 0) {
      const legacyRaw = localStorage.getItem(LEGACY_ACTIVE_LESSON_KEY);
      if (legacyRaw) {
        const legacyParsed = JSON.parse(legacyRaw);
        if (isValidLessonBundle(legacyParsed)) {
          return upsertLessonInArchive([], legacyParsed);
        }
      }
    }
    return current;
  } catch {
    return [];
  }
}

export type SaveArchiveResult =
  | { ok: true }
  | { ok: false; isQuotaExceeded: boolean; warningMessage: string };

export function saveArchiveToStorage(archive: SavedLessonRecord[]): SaveArchiveResult {
  try {
    localStorage.setItem(
      ARCHIVE_STORAGE_KEY,
      JSON.stringify(archive.slice(0, MAX_ARCHIVED_LESSONS))
    );
    return { ok: true };
  } catch (err: any) {
    const isQuotaExceeded =
      err?.name === 'QuotaExceededError' ||
      err?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err?.code === 22 ||
      err?.code === 1014;
    if (isQuotaExceeded) {
      return {
        ok: false,
        isQuotaExceeded: true,
        warningMessage:
          'Bộ nhớ lưu trữ trên trình duyệt đã đầy nên chưa thể lưu thêm giáo án mới. Vui lòng bấm "Sao lưu JSON" để tải về máy và xóa bớt các bài cũ trong mục Lưu trữ.',
      };
    }
    return {
      ok: false,
      isQuotaExceeded: false,
      warningMessage:
        'Không thể lưu kho giáo án vào trình duyệt lúc này. Vui lòng bấm "Sao lưu JSON" để tránh mất dữ liệu.',
    };
  }
}

export function loadActiveLessonIdFromStorage(): string | null {
  try {
    return localStorage.getItem(ACTIVE_LESSON_ID_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function mergePreseededLessons(
  archive: SavedLessonRecord[],
  seeds: GeneratedLessonBundle[],
  alreadySeededIds: string[]
): {
  archive: SavedLessonRecord[];
  newlySeededIds: string[];
  seededIds: string[];
} {
  const seen = new Set(alreadySeededIds);
  let nextArchive = [...archive];
  const newlySeededIds: string[] = [];

  for (let i = seeds.length - 1; i >= 0; i--) {
    const seed = seeds[i];
    if (seen.has(seed.id)) continue;
    seen.add(seed.id);
    newlySeededIds.push(seed.id);
    if (!nextArchive.some((item) => item.id === seed.id)) {
      nextArchive = upsertLessonInArchive(nextArchive, seed, {
        isSample: seed.sourceType === 'sample',
        nowIso: seed.createdAt,
      });
    }
  }

  return {
    archive: nextArchive,
    newlySeededIds,
    seededIds: Array.from(seen),
  };
}

export function loadPreseededIdsFromStorage(): string[] {
  try {
    const raw = localStorage.getItem(PRE_SEEDED_IDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function savePreseededIdsToStorage(ids: string[]): void {
  try {
    localStorage.setItem(PRE_SEEDED_IDS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function saveActiveLessonIdToStorage(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_LESSON_ID_STORAGE_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_LESSON_ID_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export type LessonOrientation = 'ICT' | 'CS' | 'Chung';

export interface ArchiveStats {
  total: number;
  byGrade: {
    grade10: number;
    grade11: number;
    grade12: number;
  };
  byOrientation: {
    ict: number;
    cs: number;
    chung: number;
  };
}

export function classifyLessonOrientation(lesson: SavedLessonRecord): LessonOrientation {
  const lp = lesson.lessonPlan;
  const rawHeaderText = [lp.tenBaiHoc, lp.monHoc, lp.boSach, lesson.sourceTitle]
    .filter(Boolean)
    .join(' ');
  const headerText = rawHeaderText.toLowerCase();

  // Check explicit GDPT 2018 orientation labels first
  if (/\bcs\b|khoa học máy tính/i.test(headerText)) {
    return 'CS';
  }
  if (/\bict\b|tin học ứng dụng|tin học định hướng ứng dụng/i.test(headerText)) {
    return 'ICT';
  }

  // Non-Informatics subjects without explicit CS/ICT tags fall into 'Chung'
  const subject = (lp.monHoc || '').trim().toLowerCase();
  if (subject && !subject.includes('tin học') && !subject.includes('informatics')) {
    return 'Chung';
  }

  const rawFullText = [
    rawHeaderText,
    ...(lp.mucTieu?.kienThuc ?? []),
    ...(lp.mucTieu?.nangLuc?.nangLucDacThu ?? []),
  ].join(' ');
  const fullText = rawFullText.toLowerCase();

  // Computer Science / Programming signals (keep 'AI' case-sensitive so Vietnamese 'ai' never matches)
  if (
    /\bAI\b/.test(rawFullText) ||
    /\b(python|c\+\+|java|javascript|scratch|algorithm)\b|lập trình|thuật toán|cấu trúc dữ liệu|hệ nhị phân|mã nhị phân|vòng lặp|câu lệnh rẽ nhánh|chương trình con|đệ quy|trí tuệ nhân tạo/i.test(
      fullText
    )
  ) {
    return 'CS';
  }

  // ICT / Applied IT signals (graphics, office productivity, database, web design, multimedia)
  if (
    /\b(inkscape|gimp|photoshop|html|css|sql|word|excel|powerpoint)\b|đồ hoạ|đồ họa|thiết kế|văn bản|bảng tính|trình chiếu|cơ sở dữ liệu|trang web|đa phương tiện|mạng xã hội|phần mềm ứng dụng/i.test(
      fullText
    )
  ) {
    return 'ICT';
  }

  return 'Chung';
}

export function computeArchiveStats(lessons: SavedLessonRecord[]): ArchiveStats {
  const stats: ArchiveStats = {
    total: lessons.length,
    byGrade: { grade10: 0, grade11: 0, grade12: 0 },
    byOrientation: { ict: 0, cs: 0, chung: 0 },
  };

  for (const item of lessons) {
    const lop = String(item.lessonPlan.lop || '').trim();
    if (lop.includes('10')) {
      stats.byGrade.grade10 += 1;
    } else if (lop.includes('11')) {
      stats.byGrade.grade11 += 1;
    } else if (lop.includes('12')) {
      stats.byGrade.grade12 += 1;
    }

    const orientation = classifyLessonOrientation(item);
    if (orientation === 'ICT') {
      stats.byOrientation.ict += 1;
    } else if (orientation === 'CS') {
      stats.byOrientation.cs += 1;
    } else {
      stats.byOrientation.chung += 1;
    }
  }

  return stats;
}
