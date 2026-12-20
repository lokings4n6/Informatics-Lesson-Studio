import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_LESSON_16 } from '../data/sampleLesson16';
import { LESSON_12_GRAPHICS } from '../data/lesson12Graphics';
import {
  classifyLessonOrientation,
  computeArchiveStats,
  duplicateLessonInArchive,
  filterLessonsInArchive,
  getSourceTypeLabel,
  isValidLessonBundle,
  mergePreseededLessons,
  parseImportedArchiveJson,
  removeLessonFromArchive,
  renameLessonInArchive,
  saveArchiveToStorage,
  upsertLessonInArchive,
} from './lessonArchive';

test('upsertLessonInArchive adds new lessons to the front and deduplicates by id', () => {
  const first = upsertLessonInArchive([], SAMPLE_LESSON_16, {
    isSample: true,
    nowIso: '2026-12-20T01:00:00.000Z',
  });
  assert.equal(first.length, 1);
  assert.equal(first[0].isSample, true);

  const secondLesson = {
    ...SAMPLE_LESSON_16,
    id: 'lesson-custom-1',
    lessonPlan: { ...SAMPLE_LESSON_16.lessonPlan, tenBaiHoc: 'Bài 17: Biến và lệnh gán', lop: '10' },
  };
  const updated = upsertLessonInArchive(first, secondLesson, {
    nowIso: '2026-12-20T02:00:00.000Z',
  });
  assert.equal(updated.length, 2);
  assert.equal(updated[0].id, 'lesson-custom-1');

  const reSavedSample = upsertLessonInArchive(updated, SAMPLE_LESSON_16, {
    nowIso: '2026-12-20T03:00:00.000Z',
  });
  assert.equal(reSavedSample.length, 2);
  assert.equal(reSavedSample[0].id, SAMPLE_LESSON_16.id);
  assert.equal(reSavedSample[0].isSample, true);
});

test('rename, duplicate, and remove operate cleanly without mutating original array', () => {
  const base = upsertLessonInArchive([], SAMPLE_LESSON_16, {
    nowIso: '2026-12-20T01:00:00.000Z',
  });

  const renamed = renameLessonInArchive(
    base,
    SAMPLE_LESSON_16.id,
    '<b>Bài 16: Python nâng cao</b><script>alert(1)</script>'
  );
  assert.equal(renamed[0].lessonPlan.tenBaiHoc.includes('<script>'), false);
  assert.equal(renamed[0].lessonPlan.tenBaiHoc.includes('Python nâng cao'), true);
  assert.equal(base[0].lessonPlan.tenBaiHoc, SAMPLE_LESSON_16.lessonPlan.tenBaiHoc);

  const duped = duplicateLessonInArchive(renamed, SAMPLE_LESSON_16.id, 'lesson-copy-1');
  assert.equal(duped.length, 2);
  assert.equal(duped[0].id, 'lesson-copy-1');
  assert.match(duped[0].lessonPlan.tenBaiHoc, /\(Bản sao\)/);

  const removed = removeLessonFromArchive(duped, 'lesson-copy-1');
  assert.equal(removed.length, 1);
  assert.equal(removed[0].id, SAMPLE_LESSON_16.id);
});

test('filterLessonsInArchive filters by search query and grade bucket', () => {
  const base = upsertLessonInArchive([], SAMPLE_LESSON_16, {
    nowIso: '2026-12-20T01:00:00.000Z',
  });
  const grade11 = upsertLessonInArchive(
    base,
    {
      ...SAMPLE_LESSON_16,
      id: 'lesson-11',
      sourceType: 'pdf',
      sourceTitle: 'sgk-tin-11-csdl.pdf',
      lessonPlan: { ...SAMPLE_LESSON_16.lessonPlan, tenBaiHoc: 'Cơ sở dữ liệu quan hệ', lop: '11' },
    },
    { nowIso: '2026-12-20T02:00:00.000Z' }
  );

  assert.equal(filterLessonsInArchive(grade11, 'python', 'all').length, 1);
  assert.equal(filterLessonsInArchive(grade11, '', '11').length, 1);
  assert.equal(filterLessonsInArchive(grade11, 'python', '11').length, 0);
  assert.equal(filterLessonsInArchive(grade11, '', 'other').length, 0);
  assert.equal(getSourceTypeLabel('docx'), 'Word');
});

test('parseImportedArchiveJson imports wrapped lesson arrays and rejects invalid JSON', () => {
  const payload = JSON.stringify({
    app: 'Informatics Lesson Studio',
    lessons: [SAMPLE_LESSON_16],
  });
  const imported = parseImportedArchiveJson(payload);
  assert.equal(imported.length, 1);
  assert.equal(imported[0].id, SAMPLE_LESSON_16.id);

  assert.throws(() => parseImportedArchiveJson('{"foo":"bar"}'), /không chứa dữ liệu giáo án/);
});

test('LESSON_12_GRAPHICS is valid CV 5512 bundle and mergePreseededLessons does not resurrect deleted lessons', () => {
  assert.equal(isValidLessonBundle(LESSON_12_GRAPHICS), true);
  assert.equal(LESSON_12_GRAPHICS.lessonPlan.tienTrinhDayHoc.length, 4);
  const totalMinutes = LESSON_12_GRAPHICS.lessonPlan.tienTrinhDayHoc.reduce(
    (sum, act) => sum + act.durationMinutes,
    0
  );
  assert.equal(totalMinutes, 45);
  const teacherMinutes = LESSON_12_GRAPHICS.teacher.timeAllocation.reduce(
    (sum, slot) => sum + slot.minutes,
    0
  );
  assert.equal(teacherMinutes, 45);
  const rubricTotal = LESSON_12_GRAPHICS.teacher.rubric.reduce(
    (sum, item) => sum + item.weightPercent,
    0
  );
  assert.equal(rubricTotal, 100);

  const firstRun = mergePreseededLessons([], [LESSON_12_GRAPHICS], []);
  assert.equal(firstRun.archive.length, 1);
  assert.equal(firstRun.newlySeededIds.length, 1);
  assert.equal(firstRun.archive[0].id, LESSON_12_GRAPHICS.id);

  // Simulate user deleting the pre-seeded lesson and reloading
  const afterDelete = removeLessonFromArchive(firstRun.archive, LESSON_12_GRAPHICS.id);
  const secondRun = mergePreseededLessons(afterDelete, [LESSON_12_GRAPHICS], firstRun.seededIds);
  assert.equal(secondRun.archive.length, 0);
  assert.equal(secondRun.newlySeededIds.length, 0);
});

test('saveArchiveToStorage returns warning message on QuotaExceededError', () => {
  const original = (globalThis as any).localStorage;
  try {
    (globalThis as any).localStorage = {
      setItem: () => {
        const err = new Error('Storage full');
        err.name = 'QuotaExceededError';
        throw err;
      },
    };
    const res = saveArchiveToStorage([]);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.isQuotaExceeded, true);
      assert.match(res.warningMessage, /Sao lưu JSON/);
    }

    (globalThis as any).localStorage = {
      setItem: () => undefined,
    };
    const okRes = saveArchiveToStorage([]);
    assert.deepEqual(okRes, { ok: true });
  } finally {
    if (original === undefined) {
      delete (globalThis as any).localStorage;
    } else {
      (globalThis as any).localStorage = original;
    }
  }
});

test('computeArchiveStats counts total, grade buckets (10/11/12), and orientations (ICT/CS/Chung)', () => {
  const ict10 = { ...LESSON_12_GRAPHICS, savedAt: '2026-12-20T01:00:00.000Z' };
  const cs10 = { ...SAMPLE_LESSON_16, savedAt: '2026-12-20T02:00:00.000Z' };
  const chung11 = {
    ...SAMPLE_LESSON_16,
    id: 'lesson-chung-11',
    sourceTitle: 'Đạo đức và văn hóa giao tiếp trên mạng',
    savedAt: '2026-12-20T03:00:00.000Z',
    lessonPlan: {
      ...SAMPLE_LESSON_16.lessonPlan,
      tenBaiHoc: 'Bài 2: Đạo đức và văn hóa giao tiếp trên mạng',
      monHoc: 'Tin học',
      lop: '11',
      mucTieu: {
        kienThuc: ['Ứng xử văn minh trên không gian mạng'],
        nangLuc: { nangLucChung: ['Giao tiếp'], nangLucDacThu: ['Nhận thức chuẩn mực'] },
        phamChat: ['Trách nhiệm'],
      },
    },
  };
  const cs12 = {
    ...SAMPLE_LESSON_16,
    id: 'lesson-cs-12',
    savedAt: '2026-12-20T04:00:00.000Z',
    lessonPlan: {
      ...SAMPLE_LESSON_16.lessonPlan,
      tenBaiHoc: 'Bài 5: Giới thiệu Trí tuệ nhân tạo (CS)',
      lop: '12',
    },
  };

  assert.equal(classifyLessonOrientation(ict10), 'ICT');
  assert.equal(classifyLessonOrientation(cs10), 'CS');
  assert.equal(classifyLessonOrientation(chung11), 'Chung');
  assert.equal(classifyLessonOrientation(cs12), 'CS');

  const stats = computeArchiveStats([ict10, cs10, chung11, cs12]);
  assert.equal(stats.total, 4);
  assert.deepEqual(stats.byGrade, { grade10: 2, grade11: 1, grade12: 1 });
  assert.deepEqual(stats.byOrientation, { ict: 1, cs: 2, chung: 1 });
});
