import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDraftLessonBundle,
  buildTemplateOutlineText,
  computeActivityTiming,
} from './lessonTemplate';

test('computeActivityTiming sums strictly to requested total across durations', () => {
  for (const total of [35, 45, 90, 135]) {
    const split = computeActivityTiming(total);
    assert.equal(split.khoiDong + split.hinhThanh + split.luyenTap + split.vanDung, total);
    assert.ok(split.khoiDong > 0);
    assert.ok(split.hinhThanh > 0);
    assert.ok(split.luyenTap > 0);
    assert.ok(split.vanDung > 0);
  }
});

test('buildTemplateOutlineText includes subject, grade, title, and 4 CV 5512 activities', () => {
  const outline = buildTemplateOutlineText({
    subjectId: 'ngu_van',
    grade: 'Lớp 11',
    title: 'Chí Phèo – Nam Cao',
    textbook: 'Kết nối tri thức với cuộc sống',
    durationMinutes: 90,
    learningGoal: 'Phân tích bi kịch bị từ chối quyền làm người của nhân vật.',
  });
  assert.ok(outline.includes('Ngữ văn'));
  assert.ok(outline.includes('Lớp 11'));
  assert.ok(outline.includes('Chí Phèo – Nam Cao'));
  assert.ok(outline.includes('90 phút'));
  assert.ok(outline.includes('Khởi động'));
  assert.ok(outline.includes('Hình thành kiến thức mới'));
  assert.ok(outline.includes('Luyện tập'));
  assert.ok(outline.includes('Vận dụng'));
});

test('buildDraftLessonBundle creates a valid 4-activity multi-subject bundle with 100% rubric', () => {
  const bundle = buildDraftLessonBundle(
    {
      subjectId: 'vat_ly',
      grade: 'Lớp 10',
      title: 'Định luật II Newton',
      textbook: 'Chân trời sáng tạo',
      durationMinutes: 45,
    },
    '2026-12-20T00:00:00.000Z'
  );

  assert.equal(bundle.lessonPlan.monHoc, 'Vật lý');
  assert.equal(bundle.lessonPlan.lop, 'Lớp 10');
  assert.equal(bundle.lessonPlan.tenBaiHoc, 'Định luật II Newton');
  assert.equal(bundle.lessonPlan.tienTrinhDayHoc.length, 4);

  const actTotal = bundle.lessonPlan.tienTrinhDayHoc.reduce(
    (sum, act) => sum + act.durationMinutes,
    0
  );
  assert.equal(actTotal, 45);

  const rubricTotal = bundle.teacher.rubric.reduce((sum, r) => sum + r.weightPercent, 0);
  assert.equal(rubricTotal, 100);
  assert.ok(bundle.student.pythonLabs.length >= 2);
});

test('buildDraftLessonBundle supports custom subject names and sanitizes script tags', () => {
  const bundle = buildDraftLessonBundle({
    subjectId: 'khac',
    customSubject: 'Giáo dục địa phương <script>alert(1)</script>',
    grade: 'Lớp 10',
    title: 'Di sản văn hóa tỉnh',
    textbook: 'Tài liệu nội bộ / Tự biên soạn',
    durationMinutes: 45,
  });

  assert.ok(!bundle.lessonPlan.monHoc.includes('<script>'));
  assert.ok(bundle.lessonPlan.monHoc.includes('Giáo dục địa phương'));
});
