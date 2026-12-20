import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { FileState, GoogleGenAI } from '@google/genai';
import {
  CHUNK_SIZE_BYTES,
  isValidUploadId,
  MAX_CHUNK_BYTES,
  MAX_UPLOAD_BYTES,
  resolveCanonicalMimeType,
  sanitizePlainText,
  UploadedFileCategory,
  validateFileMagicBytes,
  validateUploadedFile,
} from '../src/utils/security';

export const UPLOAD_TEMP_ROOT = path.resolve(os.tmpdir(), 'eduplan-5512-uploads');
const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000; // sweep every 5 minutes
const GEMINI_POLL_INTERVAL_MS = 1800;
const GEMINI_POLL_TIMEOUT_MS = 120_000; // 2 minutes max wait for large textbook PDFs

export interface UploadSession {
  id: string;
  fileName: string;
  safeDisplayName: string;
  mimeType: string;
  category: UploadedFileCategory;
  expectedSize: number;
  chunkSize: number;
  totalChunks: number;
  receivedChunks: Set<number>;
  receivedBytes: number;
  filePath: string;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
}

const sessions = new Map<string, UploadSession>();

async function ensureTempRoot(): Promise<void> {
  await fs.mkdir(UPLOAD_TEMP_ROOT, { recursive: true });
}

function resolveConfinedPath(uploadId: string): string {
  if (!isValidUploadId(uploadId)) {
    throw new Error('Mã phiên tải lên không hợp lệ.');
  }
  const candidate = path.resolve(UPLOAD_TEMP_ROOT, `${uploadId}.bin`);
  if (!candidate.startsWith(UPLOAD_TEMP_ROOT + path.sep)) {
    throw new Error('Đường dẫn tệp tạm vượt ngoài thư mục cho phép.');
  }
  return candidate;
}

/**
 * Removes temp file from disk and deletes the session metadata safely.
 */
export async function cleanupUploadSession(uploadId: string): Promise<void> {
  const session = sessions.get(uploadId);
  sessions.delete(uploadId);

  let targetPath: string | null = session?.filePath ?? null;
  if (!targetPath && isValidUploadId(uploadId)) {
    try {
      targetPath = resolveConfinedPath(uploadId);
    } catch {
      targetPath = null;
    }
  }

  if (targetPath && targetPath.startsWith(UPLOAD_TEMP_ROOT + path.sep)) {
    await fs.unlink(targetPath).catch(() => undefined);
  }
}

/**
 * Periodically cleans up abandoned upload sessions to prevent disk leaks.
 */
export function startTempUploadSweeper(): NodeJS.Timeout {
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [id, session] of sessions.entries()) {
      if (now - session.updatedAt > SESSION_TTL_MS) {
        cleanupUploadSession(id).catch(() => undefined);
      }
    }
  }, CLEANUP_INTERVAL_MS);
  timer.unref?.();
  return timer;
}

/**
 * Creates a new chunked upload session and allocates an empty confined temp file.
 */
export async function createUploadSession(params: {
  fileName: string;
  mimeType?: string;
  fileSize: number;
  requestedChunkSize?: number;
}): Promise<UploadSession> {
  const validation = validateUploadedFile({
    name: params.fileName,
    size: params.fileSize,
    type: params.mimeType,
  });
  if (!validation.valid || !validation.category) {
    throw new Error(validation.error || 'Tệp tải lên không hợp lệ.');
  }

  await ensureTempRoot();

  const id = crypto.randomUUID();
  const filePath = resolveConfinedPath(id);
  const chunkSize = Math.min(
    MAX_CHUNK_BYTES,
    Math.max(256 * 1024, Number(params.requestedChunkSize) || CHUNK_SIZE_BYTES)
  );
  const totalChunks = Math.ceil(params.fileSize / chunkSize);
  const safeDisplayName = sanitizePlainText(path.basename(params.fileName)).slice(0, 120) || 'tai-lieu';
  const canonicalMime = resolveCanonicalMimeType(
    params.fileName,
    params.mimeType,
    validation.category
  );

  // Create empty temp file
  const handle = await fs.open(filePath, 'w');
  await handle.close();

  const now = Date.now();
  const session: UploadSession = {
    id,
    fileName: params.fileName,
    safeDisplayName,
    mimeType: canonicalMime,
    category: validation.category,
    expectedSize: params.fileSize,
    chunkSize,
    totalChunks,
    receivedChunks: new Set<number>(),
    receivedBytes: 0,
    filePath,
    completed: false,
    createdAt: now,
    updatedAt: now,
  };

  sessions.set(id, session);
  return session;
}

export function getUploadSession(uploadId: string): UploadSession | undefined {
  if (!isValidUploadId(uploadId)) return undefined;
  return sessions.get(uploadId);
}

/**
 * Writes a raw binary chunk directly to its exact byte offset on disk without accumulating RAM buffers.
 */
export async function writeUploadChunk(
  uploadId: string,
  chunkIndex: number,
  chunkBuffer: Buffer
): Promise<{ receivedChunks: number; totalChunks: number; receivedBytes: number }> {
  const session = getUploadSession(uploadId);
  if (!session) {
    throw new Error('Phiên tải tệp không tồn tại hoặc đã hết hạn. Vui lòng thử tải lại.');
  }
  if (session.completed) {
    throw new Error('Phiên tải tệp này đã hoàn tất.');
  }
  if (!Number.isInteger(chunkIndex) || chunkIndex < 0 || chunkIndex >= session.totalChunks) {
    throw new Error('Chỉ số phần tệp (chunk index) không hợp lệ.');
  }
  if (!chunkBuffer || chunkBuffer.byteLength <= 0) {
    throw new Error('Phần dữ liệu gửi lên bị rỗng.');
  }
  if (chunkBuffer.byteLength > MAX_CHUNK_BYTES) {
    throw new Error('Kích thước một phần tải lên vượt quá giới hạn 5 MB.');
  }

  const offset = chunkIndex * session.chunkSize;
  const expectedPartSize =
    chunkIndex === session.totalChunks - 1
      ? session.expectedSize - offset
      : session.chunkSize;

  if (chunkBuffer.byteLength !== expectedPartSize) {
    throw new Error('Kích thước phần dữ liệu không khớp với khai báo tệp.');
  }

  if (offset + chunkBuffer.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error('Tổng dung lượng tệp vượt quá giới hạn 50 MB.');
  }

  const handle = await fs.open(session.filePath, 'r+');
  try {
    await handle.write(chunkBuffer, 0, chunkBuffer.byteLength, offset);
  } finally {
    await handle.close();
  }

  if (!session.receivedChunks.has(chunkIndex)) {
    session.receivedChunks.add(chunkIndex);
    session.receivedBytes += chunkBuffer.byteLength;
  }
  session.updatedAt = Date.now();

  return {
    receivedChunks: session.receivedChunks.size,
    totalChunks: session.totalChunks,
    receivedBytes: session.receivedBytes,
  };
}

/**
 * Finalizes an upload session: checks all chunks arrived, exact size matches, and validates magic bytes.
 */
export async function completeUploadSession(uploadId: string): Promise<UploadSession> {
  const session = getUploadSession(uploadId);
  if (!session) {
    throw new Error('Phiên tải tệp không tồn tại hoặc đã hết hạn.');
  }

  if (session.receivedChunks.size !== session.totalChunks) {
    await cleanupUploadSession(uploadId);
    throw new Error(
      `Tệp chưa được tải đủ (${session.receivedChunks.size}/${session.totalChunks} phần). Vui lòng thử lại.`
    );
  }

  const stat = await fs.stat(session.filePath);
  if (stat.size !== session.expectedSize || stat.size > MAX_UPLOAD_BYTES) {
    await cleanupUploadSession(uploadId);
    throw new Error('Dung lượng tệp sau khi ghép không khớp với tệp gốc hoặc vượt giới hạn 50 MB.');
  }

  // Validate leading magic bytes to block renamed/spoofed files
  const headerBuf = Buffer.alloc(16);
  const handle = await fs.open(session.filePath, 'r');
  try {
    const { bytesRead } = await handle.read(headerBuf, 0, 16, 0);
    if (!validateFileMagicBytes(headerBuf.subarray(0, bytesRead), session.category)) {
      await cleanupUploadSession(uploadId);
      throw new Error(
        `Nội dung tệp "${session.safeDisplayName}" không đúng định dạng ${session.category.toUpperCase()}. Vui lòng kiểm tra lại tệp gốc.`
      );
    }
  } finally {
    await handle.close();
  }

  session.completed = true;
  session.updatedAt = Date.now();
  return session;
}

/**
 * Uploads a local file directly from disk to the Gemini Files API (avoiding base64 JSON inflation),
 * then polls `ai.files.get()` until state === ACTIVE.
 */
export async function uploadToGeminiAndWaitActive(
  ai: GoogleGenAI,
  params: {
    filePath: string;
    mimeType: string;
    displayName: string;
    onStatus?: (stage: 'gemini_upload' | 'gemini_processing', message: string) => void;
  }
): Promise<{ name: string; uri: string; mimeType: string }> {
  params.onStatus?.('gemini_upload', 'Đang tải tệp trực tiếp lên Gemini Files API...');

  const uploaded = await ai.files.upload({
    file: params.filePath,
    config: {
      mimeType: params.mimeType,
      displayName: params.displayName,
    },
  });

  if (!uploaded?.name) {
    throw new Error('Gemini Files API không trả về định danh tệp sau khi tải lên.');
  }

  let currentFile = uploaded;
  const startedAt = Date.now();

  while (currentFile.state === FileState.PROCESSING || currentFile.state === FileState.STATE_UNSPECIFIED) {
    if (Date.now() - startedAt > GEMINI_POLL_TIMEOUT_MS) {
      await safeDeleteGeminiFile(ai, uploaded.name);
      throw new Error('Quá thời gian chờ Gemini Files API xử lý tài liệu lớn. Vui lòng thử lại.');
    }

    params.onStatus?.(
      'gemini_processing',
      'Gemini đang xử lý & lập chỉ mục tài liệu trước khi phân tích...'
    );
    await new Promise((resolve) => setTimeout(resolve, GEMINI_POLL_INTERVAL_MS));
    currentFile = await ai.files.get({ name: uploaded.name });
  }

  if (currentFile.state === FileState.FAILED) {
    await safeDeleteGeminiFile(ai, uploaded.name);
    throw new Error(
      `Gemini Files API không thể xử lý tệp "${params.displayName}". Tệp có thể bị lỗi hoặc có mật khẩu bảo vệ.`
    );
  }

  if (!currentFile.uri) {
    await safeDeleteGeminiFile(ai, uploaded.name);
    throw new Error('Không nhận được fileUri hợp lệ từ Gemini Files API.');
  }

  return {
    name: currentFile.name || uploaded.name,
    uri: currentFile.uri,
    mimeType: currentFile.mimeType || params.mimeType,
  };
}

/**
 * Deletes a remote file from Gemini Files API without throwing if already gone.
 */
export async function safeDeleteGeminiFile(ai: GoogleGenAI | null, fileName?: string): Promise<void> {
  if (!ai || !fileName) return;
  try {
    await ai.files.delete({ name: fileName });
  } catch {
    // Ignore cleanup errors so we never mask the primary response/error
  }
}
