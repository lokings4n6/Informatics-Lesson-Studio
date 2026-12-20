import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { sanitizePlainText } from './security';

const require = createRequire(import.meta.url);

// Configure PDF.js worker for Node.js so legacy build does not fail looking for a browser worker path.
try {
  const workerPath = require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs');
  pdfjsLib.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;
} catch {
  // Fallback if worker resolution differs; pdfjs legacy fake-worker handles Node streams when available
}

const MAX_PDF_PAGES = 60;
const MAX_EXTRACTED_CHARS = 45000;
const MIN_MEANINGFUL_TEXT_CHARS = 40;

export interface PdfPageRangeOptions {
  startPage?: number;
  endPage?: number;
}

export interface PdfExtractionResult {
  text: string;
  numPages: number;
  pagesExtracted: number;
  startPage: number;
  endPage: number;
  truncated: boolean;
  hasExtractableText: boolean;
}

/**
 * Resolves an optional [startPage, endPage] range against totalPages.
 * When both/either bounds are valid positive integers with start <= end and start <= totalPages,
 * extracts strictly within that range (capped at MAX_PDF_PAGES pages from start).
 * Otherwise falls back safely to pages 1..min(totalPages, MAX_PDF_PAGES).
 */
export function resolvePdfPageRange(
  totalPages: number,
  options?: PdfPageRangeOptions
): {
  fromPage: number;
  toPage: number;
  usedCustomRange: boolean;
  rangeTruncated: boolean;
} {
  if (totalPages <= 0) {
    return { fromPage: 1, toPage: 0, usedCustomRange: false, rangeTruncated: false };
  }

  const rawStart = options?.startPage;
  const rawEnd = options?.endPage;

  const hasStart = rawStart !== undefined && rawStart !== null;
  const hasEnd = rawEnd !== undefined && rawEnd !== null;

  const startValid = !hasStart || (typeof rawStart === 'number' && Number.isInteger(rawStart) && rawStart >= 1);
  const endValid = !hasEnd || (typeof rawEnd === 'number' && Number.isInteger(rawEnd) && rawEnd >= 1);

  if ((hasStart || hasEnd) && startValid && endValid) {
    const start = hasStart ? (rawStart as number) : 1;
    const desiredEnd = hasEnd ? (rawEnd as number) : totalPages;
    if (start <= desiredEnd && start <= totalPages) {
      const clampedEnd = Math.min(totalPages, desiredEnd);
      const maxWindowEnd = Math.min(clampedEnd, start + MAX_PDF_PAGES - 1);
      return {
        fromPage: start,
        toPage: maxWindowEnd,
        usedCustomRange: true,
        rangeTruncated: clampedEnd > maxWindowEnd,
      };
    }
  }

  const fallbackEnd = Math.min(totalPages, MAX_PDF_PAGES);
  return {
    fromPage: 1,
    toPage: fallbackEnd,
    usedCustomRange: false,
    rangeTruncated: totalPages > MAX_PDF_PAGES,
  };
}

/**
 * Extracts and XSS-sanitizes text from a Word (.docx) buffer using mammoth.
 */
export async function extractTextFromDocxBuffer(buffer: Buffer): Promise<string> {
  if (!buffer || buffer.byteLength === 0) {
    throw new Error('Tệp Word (.docx) rỗng hoặc không hợp lệ.');
  }
  try {
    const result = await mammoth.extractRawText({ buffer });
    const cleaned = sanitizePlainText(result.value || '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return cleaned;
  } catch (err: any) {
    throw new Error(
      `Không thể đọc cấu trúc tệp Word (.docx): ${err?.message || 'Tệp có thể bị hỏng hoặc sai định dạng.'}`
    );
  }
}

/**
 * Extracts and XSS-sanitizes plain text directly from a Word (.docx) file on disk.
 */
export async function extractTextFromDocxFile(filePath: string): Promise<string> {
  if (!filePath) {
    throw new Error('Không tìm thấy đường dẫn tệp Word (.docx).');
  }
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    const cleaned = sanitizePlainText(result.value || '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return cleaned;
  } catch (err: any) {
    throw new Error(
      `Không thể đọc cấu trúc tệp Word (.docx): ${err?.message || 'Tệp có thể bị hỏng hoặc sai định dạng.'}`
    );
  }
}

/**
 * Extracts and XSS-sanitizes text from a PDF buffer using pdfjs-dist.
 * Respects optional [startPage, endPage] range when valid, stops early once
 * MAX_EXTRACTED_CHARS or MAX_PDF_PAGES is reached, and yields to the event loop
 * between pages so large 50MB textbooks do not freeze Node.js or trigger OOM.
 */
export async function extractTextFromPdfBuffer(
  buffer: Buffer,
  options?: PdfPageRangeOptions
): Promise<PdfExtractionResult> {
  if (!buffer || buffer.byteLength === 0) {
    throw new Error('Tệp PDF rỗng hoặc không hợp lệ.');
  }

  const data = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const loadingTask = pdfjsLib.getDocument({
    data,
    verbosity: 0,
    useSystemFonts: true,
    disableFontFace: true,
  });

  try {
    const pdfDoc = await loadingTask.promise;
    const totalPages = pdfDoc.numPages;
    const { fromPage, toPage, usedCustomRange, rangeTruncated } = resolvePdfPageRange(
      totalPages,
      options
    );
    const pageTexts: string[] = [];
    let accumulatedLength = 0;
    let pagesExtracted = 0;
    let lastPageRead = fromPage;
    let truncated = rangeTruncated;

    for (let pageNum = fromPage; pageNum <= toPage; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      try {
        const content = await page.getTextContent();
        let line = '';
        for (const item of content.items as Array<{ str?: string; hasEOL?: boolean }>) {
          if (typeof item.str === 'string') {
            line += item.str;
            line += item.hasEOL ? '\n' : ' ';
          }
        }
        const cleanedPage = sanitizePlainText(line)
          .replace(/[ \t]+\n/g, '\n')
          .replace(/ {2,}/g, ' ')
          .trim();
        if (cleanedPage) {
          const shouldTagPage = toPage > fromPage || usedCustomRange;
          const entry = shouldTagPage ? `[Trang ${pageNum}]\n${cleanedPage}` : cleanedPage;
          pageTexts.push(entry);
          accumulatedLength += entry.length + 2;
        }
        pagesExtracted += 1;
        lastPageRead = pageNum;
      } finally {
        page.cleanup();
      }

      if (accumulatedLength >= MAX_EXTRACTED_CHARS) {
        if (pageNum < toPage) truncated = true;
        break;
      }

      // Yield to keep the Express server responsive during multi-page textbook extraction
      if (pagesExtracted % 3 === 0) {
        await new Promise((resolve) => setImmediate(resolve));
      }
    }

    const combined = pageTexts
      .join('\n\n')
      .replace(/\n{3,}/g, '\n\n')
      .slice(0, MAX_EXTRACTED_CHARS)
      .trim();

    return {
      text: combined,
      numPages: totalPages,
      pagesExtracted,
      startPage: fromPage,
      endPage: pagesExtracted > 0 ? lastPageRead : fromPage,
      truncated,
      hasExtractableText: combined.length >= MIN_MEANINGFUL_TEXT_CHARS,
    };
  } catch (err: any) {
    throw new Error(
      `Không thể phân tích tệp PDF bằng pdfjs-dist: ${err?.message || 'Tệp PDF bị hỏng hoặc có mật khẩu.'}`
    );
  } finally {
    await loadingTask.destroy().catch(() => undefined);
  }
}

/**
 * Reads a PDF file from disk and extracts bounded text (optionally within a page range),
 * releasing the buffer right after.
 */
export async function extractTextFromPdfFile(
  filePath: string,
  options?: PdfPageRangeOptions
): Promise<PdfExtractionResult> {
  const buffer = await fs.readFile(filePath);
  return extractTextFromPdfBuffer(buffer, options);
}
