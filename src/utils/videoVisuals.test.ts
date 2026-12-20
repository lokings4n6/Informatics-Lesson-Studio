import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanStudentText,
  formatStudentTakeaway,
  getActiveCue,
  isCodeLikeSnippet,
  pickScenePalette,
  resolveVideoIllustrationKind,
  splitNarrationIntoCues,
} from './videoVisuals';

test('resolveVideoIllustrationKind maps graphics design scenes accurately', () => {
  assert.equal(
    resolveVideoIllustrationKind(
      {
        title: 'Đồ hoạ bitmap và vectơ',
        visualHeadline: 'So sánh ảnh chụp và hình vẽ',
        visualPoints: ['Bitmap dễ vỡ hạt khi phóng to'],
        narrationText: 'Ảnh bitmap gồm các điểm ảnh nhỏ.',
      },
      'Bài 12: Phần mềm thiết kế đồ hoạ',
      'Tin học'
    ),
    'graphics_compare'
  );

  assert.equal(
    resolveVideoIllustrationKind(
      {
        title: 'Thứ tự lớp & Vẽ Quốc kì',
        visualHeadline: 'Sắp xếp ngôi sao vàng và nền đỏ',
        visualPoints: ['Đưa hình chữ nhật xuống lớp dưới'],
        narrationText: 'Trong Inkscape, đối tượng vẽ sau nằm ở lớp trên.',
      },
      'Bài 12: Phần mềm thiết kế đồ hoạ',
      'Tin học'
    ),
    'graphics_layers'
  );

  assert.equal(
    resolveVideoIllustrationKind(
      {
        title: 'Làm quen giao diện Inkscape',
        visualHeadline: '6 khu vực làm việc chính',
        visualPoints: ['Hộp công cụ và bảng màu'],
        narrationText: 'Inkscape là phần mềm thiết kế đồ hoạ miễn phí.',
      },
      'Bài 12: Phần mềm thiết kế đồ hoạ',
      'Tin học'
    ),
    'graphics_tools'
  );
});

test('resolveVideoIllustrationKind maps non-Informatics school subjects accurately', () => {
  assert.equal(
    resolveVideoIllustrationKind(
      {
        title: 'Đồ thị parabol',
        visualHeadline: 'Hàm số bậc hai y = ax² + bx + c',
        visualPoints: ['Trục đối xứng', 'Đỉnh parabol'],
        narrationText: 'Cùng quan sát đồ thị hàm số bậc hai.',
      },
      'Hàm số bậc hai',
      'Toán học'
    ),
    'math_graph'
  );

  assert.equal(
    resolveVideoIllustrationKind(
      {
        title: 'Bi kịch nhân vật',
        visualHeadline: 'Phân tích tâm lý nhân vật trong tác phẩm',
        visualPoints: ['Dẫn chứng văn bản'],
        narrationText: 'Tác giả miêu tả sâu sắc nội tâm nhân vật.',
      },
      'Chí Phèo',
      'Ngữ văn'
    ),
    'literature_story'
  );

  assert.equal(
    resolveVideoIllustrationKind(
      {
        title: 'Cân bằng phương trình',
        visualHeadline: 'Phản ứng oxi hóa – khử',
        visualPoints: ['Chất khử và chất oxi hóa'],
        narrationText: 'Tìm hiểu phản ứng hóa học trong đời sống.',
      },
      'Phản ứng oxi hóa – khử',
      'Hóa học'
    ),
    'chemistry_lab'
  );

  assert.equal(
    resolveVideoIllustrationKind(
      {
        title: 'Phân hóa khí hậu',
        visualHeadline: 'Đọc bản đồ khí hậu Việt Nam',
        visualPoints: ['Mùa gió đông bắc'],
        narrationText: 'Khí hậu nhiệt đới ẩm gió mùa.',
      },
      'Thiên nhiên nhiệt đới ẩm gió mùa',
      'Địa lý'
    ),
    'geography_globe'
  );
});

test('pickScenePalette cycles across bright palettes safely and cleanStudentText removes dev terms', () => {
  const p0 = pickScenePalette(0);
  const p1 = pickScenePalette(1);
  assert.notEqual(p0.bgStart, p1.bgStart);
  assert.equal(pickScenePalette(4).bgStart, p0.bgStart);

  const cleaned = cleanStudentText('Sắp xếp Z-order bằng Web Speech API (vi-VN)');
  assert.ok(!cleaned.includes('Z-order'));
  assert.ok(!cleaned.includes('Web Speech API'));
  assert.ok(cleaned.includes('thứ tự lớp'));
});

test('splitNarrationIntoCues splits long Vietnamese narration into short progressive cues', () => {
  const longText =
    'Khi vẽ Quốc kì Việt Nam, em vẽ ngôi sao vàng năm cánh trước với năm đỉnh và tỉ lệ góc không phẩy bốn. Tiếp theo, em vẽ hình chữ nhật màu đỏ có tỉ lệ rộng và dài là hai chia ba. Cuối cùng, em lưu tệp dưới định dạng vectơ để in sắc nét.';
  const cues = splitNarrationIntoCues(longText, 13);
  assert.ok(cues.length >= 4);
  for (const cue of cues) {
    const wordCount = cue.split(/\s+/).filter(Boolean).length;
    assert.ok(wordCount <= 13, `Cue too long (${wordCount} words): ${cue}`);
  }
  assert.equal(getActiveCue(cues, 0).index, 0);
  assert.equal(getActiveCue(cues, 1).index, cues.length - 1);
  assert.ok(getActiveCue(cues, 0.5).cue.length > 0);
});

test('isCodeLikeSnippet and formatStudentTakeaway keep takeaways free of raw code', () => {
  assert.equal(isCodeLikeSnippet('print("Xin chao")\nx = 5'), true);
  assert.equal(isCodeLikeSnippet('>>> 2 ** 10\n1024'), true);
  assert.equal(
    isCodeLikeSnippet('Ví dụ thực tế:\n• Ảnh chụp hoa sao nhái → Bitmap'),
    false
  );

  const fromCodeScene = formatStudentTakeaway(
    {
      title: 'Phép tính cơ bản',
      visualHeadline: 'Hiểu quy tắc tính',
      visualPoints: ['Chia lấy nguyên và chia lấy dư', 'Áp dụng vào bài toán thực tế'],
      narrationText: 'Hãy xem hai ví dụ đời sống.',
      codeSnippet: 'print("Chia nguyen:", 17 // 5)\nprint("Chia du:", 17 % 5)',
    },
    'Toán ứng dụng'
  );
  assert.ok(!fromCodeScene.bullets.join(' ').includes('print('));
  assert.equal(fromCodeScene.bullets.length, 2);

  const fromNoteScene = formatStudentTakeaway(
    {
      title: 'Đồ hoạ',
      visualHeadline: 'Bitmap và Vectơ',
      visualPoints: ['Ý 1'],
      narrationText: 'So sánh ảnh.',
      codeSnippet: 'Ví dụ thực tế:\n• Logo CLB → Vectơ\n• Ảnh chụp → Bitmap',
    },
    'Bài 12'
  );
  assert.equal(fromNoteScene.heading, 'Ví dụ thực tế');
  assert.equal(fromNoteScene.bullets.length, 2);
});
