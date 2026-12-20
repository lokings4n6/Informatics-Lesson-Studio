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

export interface PdfExtractionResult {
  text: string;
  numPages: number;
  pagesExtracted: number;
  truncated: boolean;
  hasExtractableText: boolean;
}

/**
 * Extracts and XSS-sanitizes plain text from a Word (.docx) buffer using mammoth.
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
 * Stops early once MAX_EXTRACTED_CHARS or MAX_PDF_PAGES is reached and yields to the
 * event loop between pages so large 50MB textbooks do not freeze Node.js or trigger OOM.
 */
export async function extractTextFromPdfBuffer(buffer: Buffer): Promise<PdfExtractionResult> {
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
    const pagesToRead = Math.min(totalPages, MAX_PDF_PAGES);
    const pageTexts: string[] = [];
    let accumulatedLength = 0;
    let pagesExtracted = 0;
    let truncated = totalPages > MAX_PDF_PAGES;

    for (let pageNum = 1; pageNum <= pagesToRead; pageNum++) {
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
          const entry = pagesToRead > 1 ? `[Trang ${pageNum}]\n${cleanedPage}` : cleanedPage;
          pageTexts.push(entry);
          accumulatedLength += entry.length + 2;
        }
        pagesExtracted = pageNum;
      } finally {
        page.cleanup();
      }

      if (accumulatedLength >= MAX_EXTRACTED_CHARS) {
        if (pageNum < totalPages) truncated = true;
        break;
      }

      // Yield to keep the Express server responsive during multi-page textbook extraction
      if (pageNum % 3 === 0) {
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
 * Reads a PDF file from disk and extracts bounded text, releasing the buffer right after.
 */
export async function extractTextFromPdfFile(filePath: string): Promise<PdfExtractionResult> {
  const buffer = await fs.readFile(filePath);
  return extractTextFromPdfBuffer(buffer);
}
