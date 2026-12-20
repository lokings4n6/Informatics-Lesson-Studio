import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractTextFromDocxBuffer,
  extractTextFromPdfBuffer,
  extractTextFromPdfFile,
  resolvePdfPageRange,
} from './documentParser';

/**
 * Builds a minimal valid multi-page PDF byte buffer containing the specified ASCII text per page.
 */
function buildMultiPagePdfBuffer(pageTexts: string[]): Buffer {
  const objects: string[] = [];
  const pageObjNums: number[] = [];

  // 1 = Catalog, 2 = Pages, 3 = Font
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(''); // placeholder for object 2 (Pages)
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');

  let nextObjNum = 4;
  for (const text of pageTexts) {
    const pageObjNum = nextObjNum++;
    const contentObjNum = nextObjNum++;
    pageObjNums.push(pageObjNum);

    const escaped = text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    const streamContent = `BT\n/F1 12 Tf\n72 720 Td\n(${escaped}) Tj\nET`;

    objects.push(
      `${pageObjNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentObjNum} 0 R /Resources << /Font << /F1 3 0 R >> >> >>\nendobj\n`
    );
    objects.push(
      `${contentObjNum} 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`
    );
  }

  const kidsRef = pageObjNums.map((n) => `${n} 0 R`).join(' ');
  objects[1] = `2 0 obj\n<< /Type /Pages /Kids [${kidsRef}] /Count ${pageTexts.length} >>\nendobj\n`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}

function buildMinimalPdfBuffer(contentText: string): Buffer {
  return buildMultiPagePdfBuffer([contentText]);
}

test('extractTextFromPdfBuffer extracts real text from a valid PDF buffer and strips XSS tags', async () => {
  const samplePdf = buildMinimalPdfBuffer(
    'Lesson 16: High-level Programming Language and Python <script>alert(1)</script>'
  );
  const result = await extractTextFromPdfBuffer(samplePdf);
  assert.equal(result.numPages, 1);
  assert.equal(result.hasExtractableText, true);
  assert.equal(result.text.includes('Lesson 16'), true);
  assert.equal(result.text.includes('Python'), true);
  assert.equal(result.text.includes('<script>'), false);
});

test('extractTextFromPdfFile extracts only the requested valid page range from disk', async () => {
  const multiPagePdf = buildMultiPagePdfBuffer([
    'Alpha Page One Overview and Introduction to Computing Systems',
    'Beta Page Two Core Binary Logic and Truth Table Concepts',
    'Gamma Page Three Algorithm Flowchart and Stepwise Refinement',
    'Delta Page Four Summary Exercises and Homework Assignments',
  ]);

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'pdf-range-test-'));
  const pdfPath = path.join(tmpDir, 'sample.pdf');
  await fs.writeFile(pdfPath, multiPagePdf);

  try {
    const ranged = await extractTextFromPdfFile(pdfPath, { startPage: 2, endPage: 3 });
    assert.equal(ranged.numPages, 4);
    assert.equal(ranged.pagesExtracted, 2);
    assert.equal(ranged.startPage, 2);
    assert.equal(ranged.endPage, 3);
    assert.equal(ranged.hasExtractableText, true);
    assert.equal(ranged.text.includes('Alpha Page One'), false);
    assert.equal(ranged.text.includes('Beta Page Two'), true);
    assert.equal(ranged.text.includes('Gamma Page Three'), true);
    assert.equal(ranged.text.includes('Delta Page Four'), false);

    // Only startPage specified: extracts from startPage through end of document
    const fromPageThree = await extractTextFromPdfFile(pdfPath, { startPage: 3 });
    assert.equal(fromPageThree.pagesExtracted, 2);
    assert.equal(fromPageThree.text.includes('Beta Page Two'), false);
    assert.equal(fromPageThree.text.includes('Gamma Page Three'), true);
    assert.equal(fromPageThree.text.includes('Delta Page Four'), true);

    // Invalid range (start > end) falls back cleanly to default full range
    const invalidRangeFallback = await extractTextFromPdfFile(pdfPath, { startPage: 4, endPage: 2 });
    assert.equal(invalidRangeFallback.pagesExtracted, 4);
    assert.equal(invalidRangeFallback.text.includes('Alpha Page One'), true);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('resolvePdfPageRange validates and resolves single, bounded, and invalid ranges', () => {
  assert.deepEqual(resolvePdfPageRange(10, { startPage: 3, endPage: 7 }), {
    fromPage: 3,
    toPage: 7,
    usedCustomRange: true,
    rangeTruncated: false,
  });
  assert.deepEqual(resolvePdfPageRange(10, { endPage: 4 }), {
    fromPage: 1,
    toPage: 4,
    usedCustomRange: true,
    rangeTruncated: false,
  });
  assert.deepEqual(resolvePdfPageRange(10, { startPage: 5, endPage: 2 }), {
    fromPage: 1,
    toPage: 10,
    usedCustomRange: false,
    rangeTruncated: false,
  });
});

test('extractTextFromPdfBuffer rejects empty or malformed buffers clearly', async () => {
  await assert.rejects(() => extractTextFromPdfBuffer(Buffer.alloc(0)), /PDF rỗng/);
  await assert.rejects(
    () => extractTextFromPdfBuffer(Buffer.from('not a valid pdf file', 'utf8')),
    /Không thể phân tích tệp PDF/
  );
});

test('extractTextFromDocxBuffer rejects empty or invalid docx buffers clearly', async () => {
  await assert.rejects(() => extractTextFromDocxBuffer(Buffer.alloc(0)), /Word \(\.docx\) rỗng/);
  await assert.rejects(
    () => extractTextFromDocxBuffer(Buffer.from('not a zip docx', 'utf8')),
    /Không thể đọc cấu trúc tệp Word/
  );
});
