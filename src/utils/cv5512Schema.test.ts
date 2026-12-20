import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CV_5512_RESPONSE_SCHEMA,
  CV_5512_SYSTEM_INSTRUCTION,
  normalizeAndValidateLessonBundle,
} from './cv5512Schema';

test('CV_5512_SYSTEM_INSTRUCTION enforces Phu luc IV rules and 4 activities', () => {
  assert.match(CV_5512_SYSTEM_INSTRUCTION, /5512\/BGD/i);
  assert.match(CV_5512_SYSTEM_INSTRUCTION, /khoi_dong/);
  assert.match(CV_5512_SYSTEM_INSTRUCTION, /hinh_thanh_kien_thuc/);
  assert.match(CV_5512_SYSTEM_INSTRUCTION, /luyen_tap/);
  assert.match(CV_5512_SYSTEM_INSTRUCTION, /van_dung/);
  assert.match(CV_5512_SYSTEM_INSTRUCTION, /45/);
});

test('CV_5512_RESPONSE_SCHEMA locks 4 activities and 4 quiz options', () => {
  const activitiesSchema =
    CV_5512_RESPONSE_SCHEMA.properties.lessonPlan.properties.tienTrinhDayHoc;
  assert.equal(activitiesSchema.minItems, 4);
  assert.equal(activitiesSchema.maxItems, 4);
  assert.deepEqual(activitiesSchema.items.properties.id.enum, [
    'khoi_dong',
    'hinh_thanh_kien_thuc',
    'luyen_tap',
    'van_dung',
  ]);
});

test('normalizeAndValidateLessonBundle enforces 45-minute total, 4 activities, and strips XSS', () => {
  const normalized = normalizeAndValidateLessonBundle({
    lessonPlan: {
      tenBaiHoc: '<script>alert(1)</script>Bài 17: Biến và lệnh gán',
      monHoc: 'Tin học',
      lop: '10',
      boSach: 'Kết nối tri thức',
      thoiLuongPhut: 90, // Should be locked to 45
      mucTieu: {
        kienThuc: ['Hiểu khái niệm biến'],
        nangLuc: {
          nangLucChung: ['Tự học'],
          nangLucDacThu: ['NLc'],
        },
        phamChat: ['Chăm chỉ'],
      },
      thietBiDayHoc: {
        giaoVien: ['Máy chiếu'],
        hocSinh: ['SGK'],
      },
      tienTrinhDayHoc: [
        { id: 'van_dung', title: 'Vận dụng', durationMinutes: 10 },
        { id: 'khoi_dong', title: 'Khởi động', durationMinutes: 10 },
      ],
    },
    student: {
      summary: 'Tóm tắt <img src=x onerror=alert(1)>',
      quiz: [
        {
          id: 'q1',
          question: 'Biến là gì?',
          options: ['A', 'B'],
          correctIndex: 9,
          hint: 'Gợi ý',
          explanation: 'Giải thích',
        },
      ],
    },
    teacher: {},
  });

  assert.equal(normalized.lessonPlan.thoiLuongPhut, 45);
  assert.equal(normalized.lessonPlan.tenBaiHoc.includes('<script>'), false);
  assert.equal(normalized.lessonPlan.tienTrinhDayHoc.length, 4);
  assert.deepEqual(
    normalized.lessonPlan.tienTrinhDayHoc.map((a) => a.id),
    ['khoi_dong', 'hinh_thanh_kien_thuc', 'luyen_tap', 'van_dung']
  );
  const sumMinutes = normalized.lessonPlan.tienTrinhDayHoc.reduce(
    (s, a) => s + a.durationMinutes,
    0
  );
  assert.equal(sumMinutes, 45);
  assert.equal(normalized.student.summary.includes('onerror='), false);
  assert.equal(normalized.student.quiz[0].options.length, 4);
  assert.equal(normalized.student.quiz[0].correctIndex, 0);
  assert.equal(normalized.teacher.timeAllocation.length, 4);
});
