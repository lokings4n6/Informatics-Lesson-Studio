import { CHUNK_SIZE_BYTES, formatBytesVi } from './security';

export interface UploadProgressInfo {
  phase:
    | 'uploading'
    | 'extracting'
    | 'gemini_upload'
    | 'gemini_processing'
    | 'generating'
    | 'cleanup'
    | 'done';
  percent: number;
  message: string;
  loadedBytes?: number;
  totalBytes?: number;
  chunkIndex?: number;
  totalChunks?: number;
}

export interface ChunkPlanItem {
  index: number;
  start: number;
  end: number;
  size: number;
}

export interface CompletedUploadInfo {
  uploadId: string;
  fileName: string;
  mimeType: string;
  size: number;
  category: 'pdf' | 'docx' | 'image';
}

/**
 * Pure helper to calculate byte ranges for chunked binary upload.
 */
export function buildChunkPlan(fileSize: number, chunkSize = CHUNK_SIZE_BYTES): ChunkPlanItem[] {
  if (!Number.isFinite(fileSize) || fileSize <= 0) return [];
  const safeChunkSize = Math.max(1, Math.floor(chunkSize));
  const chunks: ChunkPlanItem[] = [];
  let offset = 0;
  let index = 0;
  while (offset < fileSize) {
    const end = Math.min(offset + safeChunkSize, fileSize);
    chunks.push({
      index,
      start: offset,
      end,
      size: end - offset,
    });
    offset = end;
    index++;
  }
  return chunks;
}

/**
 * Parses an NDJSON stream chunk buffer cleanly into complete lines and leftover tail.
 */
export function splitNdjsonBuffer(buffer: string): { lines: string[]; remainder: string } {
  const parts = buffer.split('\n');
  const remainder = parts.pop() ?? '';
  const lines = parts.map((l) => l.trim()).filter(Boolean);
  return { lines, remainder };
}

function sendBinaryChunk(
  url: string,
  chunk: Blob,
  signal: AbortSignal | undefined,
  onChunkBytes: (loaded: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.responseType = 'json';

    const onAbort = () => {
      xhr.abort();
      reject(new DOMException('Đã hủy tải tệp lên.', 'AbortError'));
    };

    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }

    const cleanupListener = () => {
      if (signal) signal.removeEventListener('abort', onAbort);
    };

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        onChunkBytes(ev.loaded);
      }
    };

    xhr.onload = () => {
      cleanupListener();
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
        return;
      }
      const serverErr =
        (xhr.response && typeof xhr.response === 'object' && (xhr.response as any).error) ||
        (xhr.status === 413
          ? 'Phần dữ liệu tải lên vượt quá giới hạn máy chủ (413).'
          : `Lỗi khi tải phần tệp lên (HTTP ${xhr.status}).`);
      reject(new Error(String(serverErr)));
    };

    xhr.onerror = () => {
      cleanupListener();
      reject(new Error('Mất kết nối mạng khi đang tải tệp lên máy chủ.'));
    };

    xhr.ontimeout = () => {
      cleanupListener();
      reject(new Error('Quá thời gian chờ khi tải tệp lên máy chủ.'));
    };

    xhr.timeout = 60_000;
    xhr.send(chunk);
  });
}

/**
 * Uploads a File (up to 50MB+) using sequential 3MB raw binary chunks (`application/octet-stream`),
 * avoiding base64 inflation (+33%) and single-request 413 limits while keeping RAM usage low.
 */
export async function uploadFileInChunks(
  file: File,
  options?: {
    signal?: AbortSignal;
    onProgress?: (progress: UploadProgressInfo) => void;
    onSessionCreated?: (uploadId: string) => void;
  }
): Promise<CompletedUploadInfo> {
  const signal = options?.signal;
  const onProgress = options?.onProgress;

  // 1. Initialize server-side temp upload session
  const initResp = await fetch('/api/uploads/init', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type,
      fileSize: file.size,
      chunkSize: CHUNK_SIZE_BYTES,
    }),
  });

  const initData = await initResp.json().catch(() => ({}));
  if (!initResp.ok || !initData?.uploadId) {
    throw new Error(initData?.error || `Không thể khởi tạo phiên tải lên (HTTP ${initResp.status}).`);
  }

  const uploadId: string = initData.uploadId;
  const serverChunkSize: number = Number(initData.chunkSize) || CHUNK_SIZE_BYTES;
  options?.onSessionCreated?.(uploadId);

  const plan = buildChunkPlan(file.size, serverChunkSize);
  const totalChunks = plan.length;
  let uploadedBeforeChunk = 0;

  try {
    // 2. Stream each slice as raw binary via XHR for exact byte progress
    for (const part of plan) {
      const slice = file.slice(part.start, part.end);
      await sendBinaryChunk(
        `/api/uploads/${encodeURIComponent(uploadId)}/chunk?index=${part.index}`,
        slice,
        signal,
        (chunkLoaded) => {
          const totalLoaded = Math.min(file.size, uploadedBeforeChunk + chunkLoaded);
          const ratio = file.size > 0 ? totalLoaded / file.size : 1;
          onProgress?.({
            phase: 'uploading',
            percent: Math.round(ratio * 45),
            loadedBytes: totalLoaded,
            totalBytes: file.size,
            chunkIndex: part.index + 1,
            totalChunks,
            message: `Đang tải tệp lên máy chủ (${formatBytesVi(totalLoaded)} / ${formatBytesVi(file.size)} · Phần ${part.index + 1}/${totalChunks})...`,
          });
        }
      );
      uploadedBeforeChunk += part.size;
    }

    // 3. Verify assembled byte size & file magic header on server
    onProgress?.({
      phase: 'uploading',
      percent: 46,
      loadedBytes: file.size,
      totalBytes: file.size,
      chunkIndex: totalChunks,
      totalChunks,
      message: 'Đang kiểm tra tính toàn vẹn & định dạng tệp trên máy chủ...',
    });

    const completeResp = await fetch(`/api/uploads/${encodeURIComponent(uploadId)}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
    });
    const completeData = await completeResp.json().catch(() => ({}));
    if (!completeResp.ok) {
      throw new Error(completeData?.error || 'Không thể hoàn tất xác thực tệp đã tải lên.');
    }

    return {
      uploadId,
      fileName: completeData.fileName || file.name,
      mimeType: completeData.mimeType || file.type,
      size: Number(completeData.size) || file.size,
      category: completeData.category || 'pdf',
    };
  } catch (err) {
    // Best-effort cleanup of temp chunks if aborted or failed mid-upload
    fetch(`/api/uploads/${encodeURIComponent(uploadId)}`, { method: 'DELETE' }).catch(() => undefined);
    throw err;
  }
}

export async function cancelServerUpload(uploadId: string): Promise<void> {
  if (!uploadId) return;
  await fetch(`/api/uploads/${encodeURIComponent(uploadId)}`, { method: 'DELETE' }).catch(
    () => undefined
  );
}
