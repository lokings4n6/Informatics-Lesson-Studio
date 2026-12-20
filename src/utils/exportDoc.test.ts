import test from 'node:test';
import assert from 'node:assert/strict';
import { generateLessonMarkdown, generateWordDocHtml } from './exportDoc';
import { SAMPLE_LESSON_16 } from '../data/sampleLesson16';

test('generateLessonMarkdown includes all CV 5512 sections and 4 activities', () => {
  const md = generateLessonMarkdown(SAMPLE_LESSON_16.lessonPlan);
  assert.match(md, /I\. MỤC TIÊU/);
  assert.match(md, /II\. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU/);
  assert.match(md, /III\. TIẾN TRÌNH DẠY HỌC/);
  assert.match(md, /Hoạt động 1: Khởi động/);
  assert.match(md, /Hoạt động 2: Hình thành kiến thức mới/);
  assert.match(md, /Hoạt động 3: Luyện tập/);
  assert.match(md, /Hoạt động 4: Vận dụng/);
});

test('generateWordDocHtml starts with UTF-8 BOM, declares UTF-8 charset, and escapes HTML', () => {
  const html = generateWordDocHtml({
    ...SAMPLE_LESSON_16.lessonPlan,
    tenBaiHoc: 'Bài 16 <script>alert(1)</script>',
  });
  assert.equal(html.startsWith('\uFEFF'), true);
  assert.match(html, /charset=utf-8/i);
  assert.equal(html.includes('<script>alert(1)</script>'), false);
  assert.equal(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
});
