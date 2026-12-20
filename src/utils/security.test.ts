import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectLockedGoogleDriveResponse,
  formatBytesVi,
  isValidUploadId,
  MAX_UPLOAD_BYTES,
  sanitizePlainText,
  validateExternalLessonUrl,
  validateFileMagicBytes,
  validateUploadedFile,
} from './security';

test('sanitizePlainText strips script tags and event handlers', () => {
  const dirty = '<script>alert("xss")</script><b>Bài 16</b> <img src=x onerror=alert(1)>';
  const clean = sanitizePlainText(dirty);
  assert.equal(clean.includes('<script>'), false);
  assert.equal(clean.includes('onerror='), false);
  assert.equal(clean.includes('Bài 16'), true);
});

test('sanitizePlainText neutralizes encoded tags and javascript protocol', () => {
  const dirty = '&lt;script&gt;evil()&lt;/script&gt; javascript:alert(1)';
  const clean = sanitizePlainText(dirty);
  assert.equal(clean.includes('<script>'), false);
  assert.equal(/javascript:/i.test(clean), false);
});

test('validateUploadedFile accepts files between 10MB and 50MB and rejects over 50MB', () => {
  const ok18Mb = validateUploadedFile({
    name: 'sgk-tin-hoc-10.pdf',
    size: 18 * 1024 * 1024,
    type: 'application/pdf',
  });
  assert.equal(ok18Mb.valid, true);
  assert.equal(ok18Mb.category, 'pdf');

  const over50Mb = validateUploadedFile({
    name: 'sgk-qua-lon.pdf',
    size: MAX_UPLOAD_BYTES + 1,
    type: 'application/pdf',
  });
  assert.equal(over50Mb.valid, false);
  assert.match(over50Mb.error ?? '', /50 MB/);
});

test('validateUploadedFile rejects unsupported file formats with friendly Vietnamese error', () => {
  const res = validateUploadedFile({
    name: 'script.exe',
    size: 1024,
    type: 'application/x-msdownload',
  });
  assert.equal(res.valid, false);
  assert.match(res.error ?? '', /không được hỗ trợ/);
});

test('validateUploadedFile accepts valid PDF, DOCX, and Image under 50MB', () => {
  assert.equal(
    validateUploadedFile({
      name: 'bai16.pdf',
      size: 1024 * 500,
      type: 'application/pdf',
    }).category,
    'pdf'
  );
  assert.equal(
    validateUploadedFile({
      name: 'bai16.docx',
      size: 1024 * 500,
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    }).category,
    'docx'
  );
  assert.equal(
    validateUploadedFile({
      name: 'so-do.png',
      size: 1024 * 300,
      type: 'image/png',
    }).category,
    'image'
  );
});

test('validateFileMagicBytes checks real PDF, DOCX, and PNG signatures', () => {
  assert.equal(validateFileMagicBytes(Buffer.from('%PDF-1.7\n'), 'pdf'), true);
  assert.equal(validateFileMagicBytes(Buffer.from('not-a-pdf'), 'pdf'), false);
  assert.equal(validateFileMagicBytes(Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x00]), 'docx'), true);
  assert.equal(validateFileMagicBytes(Buffer.from('%PDF-1.7'), 'docx'), false);
  assert.equal(
    validateFileMagicBytes(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      'image'
    ),
    true
  );
});

test('isValidUploadId only allows strict UUID format and blocks path traversal', () => {
  assert.equal(isValidUploadId('550e8400-e29b-41d4-a716-446655440000'), true);
  assert.equal(isValidUploadId('../etc/passwd'), false);
  assert.equal(isValidUploadId('550e8400-e29b-41d4-a716-446655440000/../../x'), false);
});

test('formatBytesVi formats MB and KB with Vietnamese decimal separator', () => {
  assert.equal(formatBytesVi(0), '0 B');
  assert.equal(formatBytesVi(1536), '1,5 KB');
  assert.equal(formatBytesVi(12.5 * 1024 * 1024), '12,50 MB');
});

test('validateExternalLessonUrl blocks localhost, private IPs, and javascript scheme', () => {
  assert.equal(validateExternalLessonUrl('http://localhost:3000/secret').valid, false);
  assert.equal(validateExternalLessonUrl('http://127.0.0.1/test').valid, false);
  assert.equal(validateExternalLessonUrl('http://169.254.169.254/latest').valid, false);
  assert.equal(validateExternalLessonUrl('javascript:alert(1)').valid, false);
});

test('validateExternalLessonUrl converts Google Docs & Drive links safely', () => {
  const docRes = validateExternalLessonUrl(
    'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOp/edit'
  );
  assert.equal(docRes.valid, true);
  assert.equal(docRes.isGoogleDrive, true);
  assert.equal(
    docRes.googleDriveExportUrl,
    'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOp/export?format=txt'
  );
});

test('detectLockedGoogleDriveResponse flags Google sign-in redirects and 403 errors', () => {
  const signInMsg = detectLockedGoogleDriveResponse(
    'https://accounts.google.com/v3/signin/identifier',
    200
  );
  assert.match(signInMsg ?? '', /khóa quyền truy cập/);

  const forbiddenMsg = detectLockedGoogleDriveResponse(
    'https://drive.google.com/file/d/123/view',
    403
  );
  assert.match(forbiddenMsg ?? '', /HTTP 403/);

  const publicOk = detectLockedGoogleDriveResponse(
    'https://docs.google.com/document/d/123/export?format=txt',
    200,
    'Nội dung Tin học 10 Bài 16'
  );
  assert.equal(publicOk, null);
});
