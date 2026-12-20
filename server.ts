import 'dotenv/config';
import express from 'express';
import dns from 'node:dns/promises';
import net from 'node:net';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  extractTextFromDocxBuffer,
  extractTextFromDocxFile,
  extractTextFromPdfBuffer,
  extractTextFromPdfFile,
} from './src/utils/documentParser';
import {
  detectLockedGoogleDriveResponse,
  formatBytesVi,
  LARGE_PDF_FILES_API_THRESHOLD_BYTES,
  MAX_CHUNK_BYTES,
  MAX_UPLOAD_BYTES,
  sanitizePlainText,
  validateExternalLessonUrl,
  validateUploadedFile,
} from './src/utils/security';
import {
  CV_5512_RESPONSE_SCHEMA,
  CV_5512_SYSTEM_INSTRUCTION,
  normalizeAndValidateLessonBundle,
} from './src/utils/cv5512Schema';
import {
  cleanupUploadSession,
  completeUploadSession,
  createUploadSession,
  getUploadSession,
  safeDeleteGeminiFile,
  startTempUploadSweeper,
  UPLOAD_TEMP_ROOT,
  uploadToGeminiAndWaitActive,
  writeUploadChunk,
} from './server/uploadManager';
import { resolveGeminiModelChain, runWithModelFallback } from './server/geminiFallback';
import {
  BoundedTtsCache,
  buildTtsCacheKey,
  prepareVietnameseTtsText,
  resolveSafeTtsVoice,
} from './server/ttsHelper';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra mục Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

// Audio TTS requires v1beta (dedicated module-scope client per SDK guidelines).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAudioCache = new BoundedTtsCache(60);

function isPrivateIpAddress(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const norm = ip.toLowerCase();
    return (
      norm === '::1' ||
      norm.startsWith('fc') ||
      norm.startsWith('fd') ||
      norm.startsWith('fe80') ||
      norm === '::'
    );
  }
  return true;
}

async function assertPublicHost(hostname: string): Promise<void> {
  if (net.isIP(hostname)) {
    if (isPrivateIpAddress(hostname)) {
      throw new Error('Không thể truy cập địa chỉ IP nội bộ.');
    }
    return;
  }
  const records = await dns.lookup(hostname, { all: true });
  if (!records || records.length === 0) {
    throw new Error('Không phân giải được tên miền của liên kết.');
  }
  for (const rec of records) {
    if (isPrivateIpAddress(rec.address)) {
      throw new Error('Liên kết trỏ về địa chỉ mạng nội bộ không được phép.');
    }
  }
}

async function fetchExternalResource(rawUrl: string): Promise<{
  text: string;
  mimeType: string;
  tempFilePath?: string;
  numPages?: number;
  isLargePdf?: boolean;
}> {
  const check = validateExternalLessonUrl(rawUrl);
  if (!check.valid || !check.normalizedUrl) {
    throw new Error(check.error || 'Liên kết không hợp lệ.');
  }

  const targetUrl = check.googleDriveExportUrl || check.normalizedUrl;
  const parsed = new URL(targetUrl);
  await assertPublicHost(parsed.hostname);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'User-Agent': 'InformaticsLessonStudio-LessonFetcher/1.0',
        Accept:
          'text/plain, text/html, application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, */*',
      },
    });

    // Follow at most 2 safe redirects (common for Google Drive export links)
    let finalResponse = response;
    let redirects = 0;
    while (
      finalResponse.status >= 300 &&
      finalResponse.status < 400 &&
      finalResponse.headers.get('location') &&
      redirects < 2
    ) {
      redirects++;
      const nextLoc = new URL(finalResponse.headers.get('location')!, finalResponse.url || targetUrl);
      const lockedOnRedirect = detectLockedGoogleDriveResponse(
        nextLoc.toString(),
        finalResponse.status
      );
      if (lockedOnRedirect) {
        throw new Error(lockedOnRedirect);
      }
      const nextCheck = validateExternalLessonUrl(nextLoc.toString());
      if (!nextCheck.valid) {
        throw new Error('Liên kết chuyển hướng đến địa chỉ không an toàn.');
      }
      await assertPublicHost(nextLoc.hostname);
      finalResponse = await fetch(nextLoc.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: { 'User-Agent': 'InformaticsLessonStudio-LessonFetcher/1.0' },
      });
    }

    const lockedCheck = detectLockedGoogleDriveResponse(
      finalResponse.url || targetUrl,
      finalResponse.status
    );
    if (lockedCheck) {
      throw new Error(lockedCheck);
    }

    if (!finalResponse.ok) {
      const driveHint = check.isGoogleDrive
        ? ' Liên kết Google Drive/Docs có thể đang khóa quyền truy cập. Hãy bật "Bất kỳ ai có đường liên kết đều xem được", hoặc tải tệp về máy rồi tải lên, hoặc dán văn bản trực tiếp.'
        : ' Bạn có thể tải tệp PDF/Word về máy rồi tải lên hoặc dán văn bản trực tiếp.';
      throw new Error(
        `Không tải được nội dung từ liên kết (HTTP ${finalResponse.status}).${driveHint}`
      );
    }

    const maxMb = MAX_UPLOAD_BYTES / (1024 * 1024);
    const contentLength = Number(finalResponse.headers.get('content-length') || 0);
    if (contentLength > MAX_UPLOAD_BYTES) {
      throw new Error(`Tài liệu từ liên kết vượt quá giới hạn dung lượng ${maxMb} MB.`);
    }

    const arrayBuf = await finalResponse.arrayBuffer();
    if (arrayBuf.byteLength > MAX_UPLOAD_BYTES) {
      throw new Error(`Tài liệu từ liên kết vượt quá giới hạn dung lượng ${maxMb} MB.`);
    }

    const buffer = Buffer.from(arrayBuf);
    const contentType = (finalResponse.headers.get('content-type') || '').toLowerCase();
    const isPdf =
      contentType.includes('application/pdf') ||
      targetUrl.toLowerCase().endsWith('.pdf') ||
      buffer.subarray(0, 5).toString('ascii') === '%PDF-';

    if (isPdf) {
      if (buffer.byteLength > LARGE_PDF_FILES_API_THRESHOLD_BYTES) {
        await fs.mkdir(UPLOAD_TEMP_ROOT, { recursive: true });
        const tempPath = path.resolve(UPLOAD_TEMP_ROOT, `url-${crypto.randomUUID()}.pdf`);
        if (!tempPath.startsWith(UPLOAD_TEMP_ROOT + path.sep)) {
          throw new Error('Không thể tạo tệp tạm an toàn.');
        }
        await fs.writeFile(tempPath, buffer);
        return {
          text: '',
          mimeType: 'application/pdf',
          tempFilePath: tempPath,
          isLargePdf: true,
        };
      }

      const pdfResult = await extractTextFromPdfBuffer(buffer);
      if (pdfResult.hasExtractableText) {
        return {
          text: pdfResult.text,
          mimeType: 'text/plain',
          numPages: pdfResult.numPages,
        };
      }
      await fs.mkdir(UPLOAD_TEMP_ROOT, { recursive: true });
      const tempPath = path.resolve(UPLOAD_TEMP_ROOT, `url-${crypto.randomUUID()}.pdf`);
      if (!tempPath.startsWith(UPLOAD_TEMP_ROOT + path.sep)) {
        throw new Error('Không thể tạo tệp tạm an toàn.');
      }
      await fs.writeFile(tempPath, buffer);
      return {
        text: '',
        mimeType: 'application/pdf',
        tempFilePath: tempPath,
        numPages: pdfResult.numPages,
      };
    }

    if (
      contentType.includes('wordprocessingml.document') ||
      targetUrl.toLowerCase().endsWith('.docx')
    ) {
      const cleanedDocx = await extractTextFromDocxBuffer(buffer);
      if (!cleanedDocx) {
        throw new Error('Tệp Word (.docx) từ liên kết không có nội dung văn bản đọc được.');
      }
      return {
        text: cleanedDocx.slice(0, 45000),
        mimeType: 'text/plain',
      };
    }

    const rawString = buffer.toString('utf8');
    const lockedBodyCheck = detectLockedGoogleDriveResponse(
      finalResponse.url || targetUrl,
      finalResponse.status,
      rawString.slice(0, 4000)
    );
    if (lockedBodyCheck) {
      throw new Error(lockedBodyCheck);
    }
    // Strip HTML scripts/styles/tags cleanly
    const cleaned = sanitizePlainText(rawString);
    if (!cleaned) {
      throw new Error('Không trích xuất được nội dung văn bản từ liên kết này.');
    }
    return {
      text: cleaned.slice(0, 45000),
      mimeType: 'text/plain',
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function callGeminiWithRetry(
  ai: GoogleGenAI,
  inputBlocks: any[],
  onFallbackStatus?: (message: string) => void
) {
  const modelChain = resolveGeminiModelChain(process.env.GEMINI_MODEL);
  const { value } = await runWithModelFallback({
    models: modelChain,
    maxRetriesPerModel: 1,
    baseDelayMs: 800,
    execute: async (model) => {
      const interaction = await ai.interactions.create({
        model,
        system_instruction: CV_5512_SYSTEM_INSTRUCTION,
        input: inputBlocks,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: CV_5512_RESPONSE_SCHEMA,
        },
      });
      const text = interaction.output_text?.trim();
      if (!text) {
        throw new Error('Gemini không trả về nội dung giáo án.');
      }
      const parsed = JSON.parse(text);
      return normalizeAndValidateLessonBundle(parsed);
    },
    onFallback: ({ failedModel, nextModel, reason }) => {
      const reasonLabel =
        reason === 'rate_limit'
          ? 'chạm hạn mức (429)'
          : reason === 'unavailable'
            ? 'không khả dụng'
            : 'tạm gián đoạn';
      console.warn(`[Gemini fallback] ${failedModel} ${reasonLabel} -> switching to ${nextModel}`);
      onFallbackStatus?.(
        `Model ${failedModel} ${reasonLabel}, đang tự động chuyển sang ${nextModel}...`
      );
    },
  });
  return value;
}

async function startServer() {
  const app = express();
  startTempUploadSweeper();

  // Keep JSON limit lean (2MB) — large files (up to 50MB) flow via raw binary chunk endpoints below.
  app.use(express.json({ limit: '2mb' }));

  // Friendly Vietnamese error handler for 413 Payload Too Large or malformed JSON
  app.use((err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err?.type === 'entity.too.large' || err?.status === 413) {
      return res.status(413).json({
        error:
          'Dữ liệu gửi lên vượt quá giới hạn của một gói tin (413). Vui lòng tải tệp qua chức năng tải tệp chia nhỏ (hỗ trợ tối đa 50 MB).',
      });
    }
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({ error: 'Dữ liệu JSON gửi lên không hợp lệ.' });
    }
    return next(err);
  });

  // --- Chunked Binary Upload Routes (0% Base64 overhead, safe for 10MB–50MB+ behind proxies) ---
  app.post('/api/uploads/init', async (req, res) => {
    try {
      const { fileName, mimeType, fileSize, chunkSize } = req.body ?? {};
      const session = await createUploadSession({
        fileName: typeof fileName === 'string' ? fileName : '',
        mimeType: typeof mimeType === 'string' ? mimeType : undefined,
        fileSize: Number(fileSize),
        requestedChunkSize: Number(chunkSize) || undefined,
      });
      res.status(201).json({
        uploadId: session.id,
        chunkSize: session.chunkSize,
        totalChunks: session.totalChunks,
        maxUploadBytes: MAX_UPLOAD_BYTES,
      });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Không thể khởi tạo phiên tải tệp.' });
    }
  });

  app.post(
    '/api/uploads/:uploadId/chunk',
    express.raw({ type: 'application/octet-stream', limit: MAX_CHUNK_BYTES }),
    async (req, res) => {
      try {
        const uploadId = String(req.params.uploadId || '');
        const chunkIndex = Number(req.query.index);
        if (!Buffer.isBuffer(req.body)) {
          return res.status(400).json({
            error: 'Phần dữ liệu phải được gửi dưới dạng nhị phân (application/octet-stream).',
          });
        }
        const progress = await writeUploadChunk(uploadId, chunkIndex, req.body);
        res.json({ ok: true, ...progress });
      } catch (err: any) {
        const msg = err?.message || 'Lỗi khi ghi phần tệp lên máy chủ.';
        res.status(msg.includes('không tồn tại') ? 404 : 400).json({ error: msg });
      }
    }
  );

  app.post('/api/uploads/:uploadId/complete', async (req, res) => {
    try {
      const uploadId = String(req.params.uploadId || '');
      const session = await completeUploadSession(uploadId);
      res.json({
        ok: true,
        uploadId: session.id,
        fileName: session.safeDisplayName,
        mimeType: session.mimeType,
        size: session.expectedSize,
        category: session.category,
      });
    } catch (err: any) {
      res.status(400).json({ error: err?.message || 'Không thể xác thực tệp đã tải lên.' });
    }
  });

  app.delete('/api/uploads/:uploadId', async (req, res) => {
    const uploadId = String(req.params.uploadId || '');
    await cleanupUploadSession(uploadId);
    res.json({ ok: true });
  });

  app.post('/api/extract-url', async (req, res) => {
    let fetchedTempPath: string | undefined;
    try {
      const url = typeof req.body?.url === 'string' ? req.body.url : '';
      const result = await fetchExternalResource(url);
      fetchedTempPath = result.tempFilePath;
      res.json({
        success: true,
        text: result.text,
        hasBinaryPdf: Boolean(result.tempFilePath),
        isLargePdf: Boolean(result.isLargePdf),
        numPages: result.numPages ?? null,
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err?.message || 'Không thể đọc nội dung từ liên kết đã nhập.',
      });
    } finally {
      if (fetchedTempPath && fetchedTempPath.startsWith(UPLOAD_TEMP_ROOT + path.sep)) {
        await fs.unlink(fetchedTempPath).catch(() => undefined);
      }
    }
  });

  app.post('/api/generate-lesson', async (req, res) => {
    const streamProgress = req.headers['x-stream-progress'] === '1';
    const sendProgress = (phase: string, percent: number, message: string) => {
      if (!streamProgress || res.writableEnded) return;
      res.write(JSON.stringify({ type: 'progress', phase, percent, message }) + '\n');
    };
    const sendError = (status: number, errorMessage: string) => {
      if (streamProgress) {
        if (!res.headersSent) {
          res.status(status).json({ error: errorMessage });
          return;
        }
        if (!res.writableEnded) {
          res.write(JSON.stringify({ type: 'error', error: errorMessage }) + '\n');
          res.end();
        }
        return;
      }
      res.status(status).json({ error: errorMessage });
    };

    if (streamProgress) {
      res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();
    }

    let uploadIdToClean: string | undefined;
    let extraTempFilePath: string | undefined;
    let geminiClient: GoogleGenAI | null = null;
    let uploadedGeminiFileName: string | undefined;

    try {
      const { mode, uploadId, text, url, fileName, mimeType, base64Data } = req.body ?? {};
      const inputBlocks: any[] = [];
      let sourceTitle = 'Học liệu tùy chỉnh';
      let sourceType: 'pdf' | 'docx' | 'image' | 'link' | 'text' = 'text';

      if (mode === 'upload') {
        if (typeof uploadId !== 'string') {
          return sendError(400, 'Thiếu mã phiên tải tệp (uploadId).');
        }
        const session = getUploadSession(uploadId);
        if (!session || !session.completed) {
          return sendError(400, 'Phiên tải tệp chưa hoàn tất hoặc đã hết hạn. Vui lòng tải lại.');
        }
        uploadIdToClean = session.id;
        sourceTitle = session.safeDisplayName;

        if (session.category === 'docx') {
          sourceType = 'docx';
          sendProgress(
            'extracting',
            58,
            `Đang bóc tách nội dung Word (${formatBytesVi(session.expectedSize)})...`
          );
          let cleanedDocx = '';
          try {
            cleanedDocx = await extractTextFromDocxFile(session.filePath);
          } catch (extractErr: any) {
            return sendError(400, extractErr.message);
          }
          if (cleanedDocx.length < 20) {
            return sendError(
              400,
              'Tệp Word (.docx) không có đủ nội dung văn bản đọc được (cần ít nhất 20 ký tự).'
            );
          }
          inputBlocks.push({
            type: 'text',
            text: `Hãy chuyển đổi nội dung học liệu đã được bóc tách từ tệp Word (.docx) "${sourceTitle}" sau đây thành giáo án chuẩn Công văn 5512, phân hệ Học sinh và phân hệ Giáo viên:\n\n${cleanedDocx.slice(0, 45000)}`,
          });
        } else if (session.category === 'pdf') {
          sourceType = 'pdf';
          const isLargePdf = session.expectedSize > LARGE_PDF_FILES_API_THRESHOLD_BYTES;

          if (!isLargePdf) {
            sendProgress(
              'extracting',
              56,
              `Đang bóc tách văn bản PDF (${formatBytesVi(session.expectedSize)})...`
            );
            let pdfResult;
            try {
              pdfResult = await extractTextFromPdfFile(session.filePath);
            } catch (extractErr: any) {
              return sendError(400, extractErr.message);
            }

            if (pdfResult.hasExtractableText) {
              const truncationNote = pdfResult.truncated
                ? ` (đã trích xuất ${pdfResult.pagesExtracted}/${pdfResult.numPages} trang đầu để đảm bảo hiệu năng)`
                : ` (${pdfResult.numPages} trang)`;
              inputBlocks.push({
                type: 'text',
                text: `Hãy chuyển đổi nội dung văn bản bóc tách từ tệp PDF "${sourceTitle}"${truncationNote} sau đây thành giáo án chuẩn Công văn 5512, phân hệ Học sinh và phân hệ Giáo viên:\n\n${pdfResult.text}`,
              });
            } else {
              // Scanned PDF: send via Gemini Files API directly from disk (never base64 in JSON)
              geminiClient = getGeminiClient();
              const uploaded = await uploadToGeminiAndWaitActive(geminiClient, {
                filePath: session.filePath,
                mimeType: 'application/pdf',
                displayName: sourceTitle,
                onStatus: (stage, message) =>
                  sendProgress(stage, stage === 'gemini_upload' ? 66 : 76, message),
              });
              uploadedGeminiFileName = uploaded.name;
              inputBlocks.push({
                type: 'document',
                mime_type: uploaded.mimeType,
                uri: uploaded.uri,
              });
              inputBlocks.push({
                type: 'text',
                text: `Tệp PDF "${sourceTitle}" là bản scan dạng hình ảnh. Hãy nhận dạng nội dung trang sách và chuyển đổi thành giáo án chuẩn Công văn 5512, phân hệ Học sinh và phân hệ Giáo viên.`,
              });
            }
          } else {
            // Large textbook PDF (>12MB up to 50MB): stream directly from disk to Gemini Files API URI
            geminiClient = getGeminiClient();
            const uploaded = await uploadToGeminiAndWaitActive(geminiClient, {
              filePath: session.filePath,
              mimeType: 'application/pdf',
              displayName: sourceTitle,
              onStatus: (stage, message) =>
                sendProgress(stage, stage === 'gemini_upload' ? 64 : 76, message),
            });
            uploadedGeminiFileName = uploaded.name;
            inputBlocks.push({
              type: 'document',
              mime_type: uploaded.mimeType,
              uri: uploaded.uri,
            });
            inputBlocks.push({
              type: 'text',
              text: `Hãy phân tích tài liệu PDF dung lượng lớn "${sourceTitle}" (${formatBytesVi(session.expectedSize)}) và chuyển đổi trọng tâm bài học thành giáo án chuẩn Công văn 5512 (45 phút), phân hệ Học sinh và phân hệ Giáo viên.`,
            });
          }
        } else {
          // Image upload: stream directly from disk via Gemini Files API (zero base64 overhead)
          sourceType = 'image';
          geminiClient = getGeminiClient();
          const uploaded = await uploadToGeminiAndWaitActive(geminiClient, {
            filePath: session.filePath,
            mimeType: session.mimeType,
            displayName: sourceTitle,
            onStatus: (stage, message) =>
              sendProgress(stage, stage === 'gemini_upload' ? 66 : 76, message),
          });
          uploadedGeminiFileName = uploaded.name;
          inputBlocks.push({
            type: 'image',
            mime_type: uploaded.mimeType,
            uri: uploaded.uri,
          });
          inputBlocks.push({
            type: 'text',
            text: `Sử dụng khả năng Gemini Vision để đọc toàn bộ chữ viết, tiêu đề bài học, đoạn mã nguồn, công thức, bảng biểu và sơ đồ minh họa trong hình ảnh trang học liệu "${sourceTitle}". Sau đó chuyển đổi chính xác nội dung đọc được thành giáo án chuẩn Công văn 5512, phân hệ Học sinh (kịch bản audio, sơ đồ, ví dụ Python, quiz có gợi ý) và phân hệ Giáo viên.`,
          });
        }
      } else if (mode === 'file') {
        // Legacy fallback for small direct JSON requests (rejects payloads exceeding 2MB JSON limit)
        if (typeof base64Data !== 'string' || typeof fileName !== 'string') {
          return sendError(400, 'Thiếu dữ liệu tệp tải lên.');
        }
        const buffer = Buffer.from(base64Data, 'base64');
        const validation = validateUploadedFile({
          name: fileName,
          size: buffer.byteLength,
          type: mimeType,
        });
        if (!validation.valid) {
          return sendError(400, validation.error || 'Tệp tải lên không hợp lệ.');
        }
        sourceTitle = sanitizePlainText(fileName).slice(0, 120) || 'Tài liệu tải lên';
        if (validation.category === 'docx') {
          sourceType = 'docx';
          const cleanedDocx = await extractTextFromDocxBuffer(buffer);
          if (cleanedDocx.length < 20) {
            return sendError(400, 'Tệp Word (.docx) không có đủ nội dung văn bản đọc được.');
          }
          inputBlocks.push({
            type: 'text',
            text: `Hãy chuyển đổi nội dung học liệu từ tệp Word "${sourceTitle}" sau đây thành giáo án chuẩn Công văn 5512:\n\n${cleanedDocx.slice(0, 45000)}`,
          });
        } else {
          await fs.mkdir(UPLOAD_TEMP_ROOT, { recursive: true });
          const ext = validation.category === 'pdf' ? '.pdf' : '.img';
          const tempPath = path.resolve(UPLOAD_TEMP_ROOT, `legacy-${crypto.randomUUID()}${ext}`);
          if (!tempPath.startsWith(UPLOAD_TEMP_ROOT + path.sep)) {
            return sendError(400, 'Không thể tạo tệp tạm an toàn.');
          }
          await fs.writeFile(tempPath, buffer);
          extraTempFilePath = tempPath;
          geminiClient = getGeminiClient();
          const uploaded = await uploadToGeminiAndWaitActive(geminiClient, {
            filePath: tempPath,
            mimeType: validation.category === 'pdf' ? 'application/pdf' : mimeType || 'image/jpeg',
            displayName: sourceTitle,
          });
          uploadedGeminiFileName = uploaded.name;
          sourceType = validation.category === 'pdf' ? 'pdf' : 'image';
          inputBlocks.push({
            type: validation.category === 'pdf' ? 'document' : 'image',
            mime_type: uploaded.mimeType,
            uri: uploaded.uri,
          });
          inputBlocks.push({
            type: 'text',
            text: `Phân tích học liệu "${sourceTitle}" và chuyển đổi thành giáo án chuẩn Công văn 5512, phân hệ Học sinh và phân hệ Giáo viên.`,
          });
        }
      } else if (mode === 'link') {
        if (typeof url !== 'string') {
          return sendError(400, 'Vui lòng cung cấp đường dẫn liên kết.');
        }
        sourceType = 'link';
        sendProgress('extracting', 30, 'Đang tải và kiểm tra quyền truy cập liên kết...');
        let fetched;
        try {
          fetched = await fetchExternalResource(url);
        } catch (linkErr: any) {
          return sendError(400, linkErr?.message || 'Không thể đọc nội dung từ liên kết đã nhập.');
        }
        extraTempFilePath = fetched.tempFilePath;
        sourceTitle = sanitizePlainText(url).slice(0, 120);
        if (fetched.tempFilePath && fetched.mimeType === 'application/pdf') {
          geminiClient = getGeminiClient();
          const uploaded = await uploadToGeminiAndWaitActive(geminiClient, {
            filePath: fetched.tempFilePath,
            mimeType: 'application/pdf',
            displayName: sourceTitle,
            onStatus: (stage, message) =>
              sendProgress(stage, stage === 'gemini_upload' ? 60 : 75, message),
          });
          uploadedGeminiFileName = uploaded.name;
          inputBlocks.push({
            type: 'document',
            mime_type: uploaded.mimeType,
            uri: uploaded.uri,
          });
          inputBlocks.push({
            type: 'text',
            text: `Phân tích tài liệu PDF từ liên kết "${sourceTitle}" và tạo bộ giáo án chuẩn Công văn 5512, phân hệ Học sinh và phân hệ Giáo viên.`,
          });
        } else {
          inputBlocks.push({
            type: 'text',
            text: `Chuyển đổi nội dung học liệu trích xuất từ liên kết "${sourceTitle}" sau đây thành giáo án chuẩn Công văn 5512, phân hệ Học sinh và phân hệ Giáo viên:\n\n${fetched.text}`,
          });
        }
      } else {
        const cleanedText = sanitizePlainText(typeof text === 'string' ? text : '');
        if (!cleanedText || cleanedText.length < 20) {
          return sendError(
            400,
            'Vui lòng nhập nội dung học liệu ít nhất 20 ký tự để tạo giáo án.'
          );
        }
        sourceType = 'text';
        const firstLine = cleanedText.split('\n')[0]?.trim() || 'Học liệu văn bản';
        sourceTitle = firstLine.slice(0, 100);
        inputBlocks.push({
          type: 'text',
          text: `Hãy chuyển đổi học liệu sau thành giáo án chuẩn Công văn 5512, phân hệ Học sinh và phân hệ Giáo viên:\n\n${cleanedText.slice(0, 45000)}`,
        });
      }

      if (!geminiClient) {
        geminiClient = getGeminiClient();
      }
      sendProgress('generating', 86, 'Đang biên soạn giáo án Phụ lục IV – Công văn 5512...');
      const generated = await callGeminiWithRetry(geminiClient, inputBlocks, (fallbackMsg) => {
        sendProgress('generating', 90, fallbackMsg);
      });

      sendProgress('cleanup', 98, 'Đang dọn dẹp tệp tạm và hoàn tất...');
      const resultPayload = {
        id: `lesson-${Date.now()}`,
        createdAt: new Date().toISOString(),
        sourceTitle,
        sourceType,
        ...generated,
      };

      if (streamProgress) {
        res.write(JSON.stringify({ type: 'result', data: resultPayload }) + '\n');
        res.end();
      } else {
        res.json(resultPayload);
      }
    } catch (err: any) {
      const msg = String(err?.message || 'Có lỗi xảy ra khi gọi Gemini API.');
      const status = err?.status || (msg.includes('GEMINI_API_KEY') ? 500 : 502);
      sendError(status, msg);
    } finally {
      // Always clean up remote Gemini Files API file & local temp file to avoid leaks/quota exhaustion
      await safeDeleteGeminiFile(geminiClient, uploadedGeminiFileName);
      if (uploadIdToClean) {
        await cleanupUploadSession(uploadIdToClean);
      }
      if (extraTempFilePath && extraTempFilePath.startsWith(UPLOAD_TEMP_ROOT + path.sep)) {
        await fs.unlink(extraTempFilePath).catch(() => undefined);
      }
    }
  });

  // Vietnamese narration endpoint using Gemini Flash Lite TTS (gemini-3.8-flash-lite-tts)
  app.post('/api/tts', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Máy chủ chưa được cấu hình khóa dịch vụ giọng đọc tiếng Việt.',
      });
      return;
    }

    const textCheck = prepareVietnameseTtsText(req.body?.text);
    if (!textCheck.valid) {
      res.status(400).json({ error: textCheck.error });
      return;
    }

    const voice = resolveSafeTtsVoice(req.body?.voice);
    const cacheKey = buildTtsCacheKey(voice, textCheck.text);
    const cached = ttsAudioCache.get(cacheKey);
    if (cached) {
      res.json({
        audioBase64: cached.audioBase64,
        mimeType: cached.mimeType,
        cached: true,
      });
      return;
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: textCheck.text,
            annotations: [
              {
                type: 'speech_metadata',
                style:
                  'Giọng giáo viên Việt Nam ấm áp, truyền cảm, phát âm rõ ràng, tốc độ giảng bài tự nhiên dễ nghe',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'vi-VN',
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: 'Không nhận được dữ liệu âm thanh từ dịch vụ giọng đọc.',
        });
        return;
      }

      const payload = {
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      };
      ttsAudioCache.set(cacheKey, payload);
      res.json({ ...payload, cached: false });
    } catch (err: any) {
      const status = Number(err?.status) || 502;
      const rawMsg = String(err?.message || '');
      const isQuota =
        status === 429 ||
        rawMsg.includes('RESOURCE_EXHAUSTED') ||
        rawMsg.toLowerCase().includes('quota');
      res.status(isQuota ? 429 : status).json({
        error: isQuota
          ? 'Dịch vụ giọng đọc tạm thời đạt giới hạn lượt sử dụng. Hệ thống sẽ dùng phụ đề đồng bộ.'
          : 'Không thể tạo giọng đọc tiếng Việt lúc này. Vui lòng thử lại sau.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Informatics Lesson Studio server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
