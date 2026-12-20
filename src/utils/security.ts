export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50MB
export const CHUNK_SIZE_BYTES = 3 * 1024 * 1024; // 3MB binary chunks (safe under proxy/Cloud Run 32MB request limits)
export const MAX_CHUNK_BYTES = 5 * 1024 * 1024; // 5MB hard cap per single chunk request
export const LARGE_PDF_FILES_API_THRESHOLD_BYTES = 12 * 1024 * 1024; // >12MB PDFs prefer Gemini Files API URI

export const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.png', '.jpg', '.jpeg', '.webp'] as const;

export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

export type UploadedFileCategory = 'pdf' | 'docx' | 'image';

/**
 * Formats byte counts cleanly for Vietnamese UI labels (e.g. "12,4 MB").
 */
export function formatBytesVi(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1).replace('.', ',')} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}

/**
 * Strict UUID v4 format validation for chunked upload session IDs to prevent path traversal.
 */
export function isValidUploadId(uploadId: string): boolean {
  return (
    typeof uploadId === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uploadId)
  );
}

/**
 * Verifies leading file magic bytes on the server so renamed/spoofed files are rejected.
 */
export function validateFileMagicBytes(
  header: Uint8Array,
  category: UploadedFileCategory
): boolean {
  if (!header || header.byteLength < 4) return false;

  if (category === 'pdf') {
    // %PDF-
    return (
      header[0] === 0x25 &&
      header[1] === 0x50 &&
      header[2] === 0x44 &&
      header[3] === 0x46
    );
  }

  if (category === 'docx') {
    // OOXML .docx is a ZIP archive starting with PK\x03\x04 (or empty PK\x05\x06)
    return (
      header[0] === 0x50 &&
      header[1] === 0x4b &&
      (header[2] === 0x03 || header[2] === 0x05) &&
      (header[3] === 0x04 || header[3] === 0x06)
    );
  }

  // Image: PNG, JPEG, or WEBP
  const isPng =
    header.byteLength >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a;
  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isWebp =
    header.byteLength >= 12 &&
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50;

  return isPng || isJpeg || isWebp;
}

/**
 * Resolves a safe canonical MIME type for Gemini Files API & upload sessions.
 */
export function resolveCanonicalMimeType(
  fileName: string,
  mimeType: string | undefined,
  category: UploadedFileCategory
): string {
  if (category === 'pdf') return 'application/pdf';
  if (category === 'docx') {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  const lower = (fileName || '').toLowerCase();
  if (mimeType === 'image/png' || lower.endsWith('.png')) return 'image/png';
  if (mimeType === 'image/webp' || lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

/**
 * Strips dangerous HTML tags, script/style blocks, event handlers, and javascript: URIs
 * so plain text / extracted document content cannot inject XSS payloads.
 */
export function sanitizePlainText(input: string): string {
  if (typeof input !== 'string') return '';

  let cleaned = input
    // Remove script, style, iframe, object, embed blocks entirely
    .replace(/<\s*(script|style|iframe|object|embed|svg|math)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    // Remove remaining HTML tags
    .replace(/<[^>]+>/g, '')
    // Neutralize javascript:, vbscript:, data:text/html protocols
    .replace(/(javascript|vbscript|data\s*:\s*text\/html)\s*:/gi, '')
    // Neutralize inline event handler signatures if pasted raw
    .replace(/\bon\w+\s*=/gi, '');

  // Decode safe entities only as text, never re-parsed as HTML
  cleaned = cleaned
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  // Re-strip any newly revealed tags after entity decoding
  cleaned = cleaned.replace(/<[^>]+>/g, '');

  return cleaned.trim();
}

/**
 * Escapes text for safe insertion into HTML-based Word (.doc) export documents.
 */
export function escapeHtml(input: string): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  category?: UploadedFileCategory;
}

export function validateUploadedFile(file: {
  name: string;
  size: number;
  type?: string;
}): FileValidationResult {
  if (!file || !file.name) {
    return { valid: false, error: 'Không tìm thấy thông tin tệp tải lên.' };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return { valid: false, error: 'Tệp rỗng hoặc không hợp lệ, vui lòng chọn tài liệu có nội dung.' };
  }

  const maxMb = MAX_UPLOAD_BYTES / (1024 * 1024);
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: `Dung lượng tệp (${formatBytesVi(file.size)}) vượt quá giới hạn tối đa ${maxMb} MB. Vui lòng nén tệp hoặc tách bớt chương/trang trước khi tải lên.`,
    };
  }

  const lowerName = file.name.toLowerCase();
  const extMatch = ALLOWED_EXTENSIONS.find((ext) => lowerName.endsWith(ext));

  if (!extMatch && (!file.type || !ALLOWED_MIME_TYPES.has(file.type))) {
    return {
      valid: false,
      error: `Định dạng tệp "${file.name}" không được hỗ trợ. Chỉ chấp nhận PDF (.pdf), Word (.docx), hoặc Ảnh (PNG, JPG, WEBP).`,
    };
  }

  if (lowerName.endsWith('.pdf') || file.type === 'application/pdf') {
    return { valid: true, category: 'pdf' };
  }
  if (
    lowerName.endsWith('.docx') ||
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return { valid: true, category: 'docx' };
  }
  return { valid: true, category: 'image' };
}

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  isGoogleDrive?: boolean;
  googleDriveExportUrl?: string;
  error?: string;
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }

  // IPv4 private / link-local / CGNAT checks
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 0) return true;
  }

  return false;
}

export function validateExternalLessonUrl(rawUrl: string): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Vui lòng nhập đường dẫn liên kết hợp lệ.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Định dạng URL không hợp lệ (cần bắt đầu bằng https://).' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      error: 'Chỉ chấp nhận giao thức HTTP hoặc HTTPS để đảm bảo an toàn.',
    };
  }

  if (isPrivateOrLocalHostname(parsed.hostname)) {
    return {
      valid: false,
      error: 'Không được phép truy cập địa chỉ mạng nội bộ hoặc localhost.',
    };
  }

  // Detect Google Docs / Google Drive links and map to safe public export URL
  const host = parsed.hostname.toLowerCase();
  if (host === 'docs.google.com' || host === 'drive.google.com') {
    const docMatch = parsed.pathname.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
    if (docMatch) {
      return {
        valid: true,
        normalizedUrl: parsed.toString(),
        isGoogleDrive: true,
        googleDriveExportUrl: `https://docs.google.com/document/d/${docMatch[1]}/export?format=txt`,
      };
    }

    const driveFileMatch =
      parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
      parsed.searchParams.get('id')?.match(/^([a-zA-Z0-9_-]+)$/);
    if (driveFileMatch) {
      const fileId = Array.isArray(driveFileMatch) ? driveFileMatch[1] : driveFileMatch;
      return {
        valid: true,
        normalizedUrl: parsed.toString(),
        isGoogleDrive: true,
        googleDriveExportUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      };
    }

    return {
      valid: true,
      normalizedUrl: parsed.toString(),
      isGoogleDrive: true,
      googleDriveExportUrl: parsed.toString(),
    };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    isGoogleDrive: false,
  };
}

/**
 * Detects when a Google Drive / Google Docs URL redirects to Google Sign-In
 * or returns an access-denied / permission-locked response.
 */
export function detectLockedGoogleDriveResponse(
  finalUrl: string,
  status: number,
  bodySnippet = ''
): string | null {
  const guidance =
    'Vui lòng bật chia sẻ công khai ("Bất kỳ ai có đường liên kết đều xem được"), hoặc tải file PDF/Word về máy rồi tải lên, hoặc dán trực tiếp văn bản bài học.';

  try {
    const host = new URL(finalUrl).hostname.toLowerCase();
    if (host === 'accounts.google.com') {
      return `Liên kết Google Drive/Docs đang bị khóa quyền truy cập. ${guidance}`;
    }
  } catch {
    // Ignore malformed finalUrl
  }

  if (status === 401 || status === 403) {
    return `Liên kết Google Drive/tài liệu bị khóa quyền truy cập (HTTP ${status}). ${guidance}`;
  }

  const lower = bodySnippet.toLowerCase();
  if (
    lower.includes('you need access') ||
    lower.includes('request access') ||
    lower.includes('bạn cần có quyền truy cập') ||
    (lower.includes('accounts.google.com') && lower.includes('servicelogin'))
  ) {
    return `Liên kết Google Drive/Docs đang yêu cầu quyền truy cập (chưa mở công khai). ${guidance}`;
  }

  return null;
}

