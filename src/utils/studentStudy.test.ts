import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSON_12_GRAPHICS } from '../data/lesson12Graphics';
import { buildFlashcardsFromLesson, cleanStudentExampleNote, splitReadableLines } from './studentStudy';

test('buildFlashcardsFromLesson creates focused non-code flashcards from lesson content', () => {
  const cards = buildFlashcardsFromLesson(LESSON_12_GRAPHICS.lessonPlan, LESSON_12_GRAPHICS.student);
  assert.ok(cards.length >= 4 && cards.length <= 8);
  assert.ok(cards.some((c) => c.frontQuestion.includes('Chọn công cụ') || c.frontQuestion.includes('Bitmap')));
  for (const c of cards) {
    assert.ok(c.frontQuestion.trim().length > 0);
    assert.ok(c.backAnswer.trim().length > 0);
  }
});

test('cleanStudentExampleNote filters raw code blocks and keeps human-readable notes', () => {
  assert.equal(cleanStudentExampleNote('print("Hello")\nx = 1'), '');
  assert.equal(cleanStudentExampleNote('>>> 2 ** 10\n1024'), '');
  assert.equal(cleanStudentExampleNote('• Nháy thường: tô nền Fill'), '• Nháy thường: tô nền Fill');
  assert.deepEqual(splitReadableLines('• Ý một\n- Ý hai'), ['Ý một', 'Ý hai']);
});
