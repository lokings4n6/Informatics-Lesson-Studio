import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ClipboardPaste,
  FileText,
  FileUp,
  LayoutTemplate,
  Link2,
  Loader2,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  CHUNK_SIZE_BYTES,
  formatBytesVi,
  LARGE_PDF_FILES_API_THRESHOLD_BYTES,
  MAX_UPLOAD_BYTES,
  sanitizePlainText,
  validateExternalLessonUrl,
  validateUploadedFile,
} from '../utils/security';
import { UploadProgressInfo } from '../utils/chunkedUpload';
import { SAMPLE_LESSON_16_RAW_TEXT } from '../data/sampleLesson16';
import { QuickTemplateModal } from './QuickTemplateModal';
import { buildTemplateOutlineText, LessonTemplateInput } from '../utils/lessonTemplate';

export type InputSourceMode = 'file' | 'link' | 'text';

export interface GeneratePayload {
  mode: InputSourceMode;
  text?: string;
  url?: string;
  file?: File;
  startPage?: number;
  endPage?: number;
}

interface InputPanelProps {
  onGenerate: (payload: GeneratePayload) => Promise<void>;
  onLoadSampleLesson: () => void;
  onCreateDraftLesson?: (input: LessonTemplateInput) => void;
  onOpenLibrary?: () => void;
  savedCount?: number;
  onClearError?: () => void;
  onCancel?: () => void;
  isGenerating: boolean;
  uploadProgress?: UploadProgressInfo | null;
  errorMessage: string | null;
  currentLessonTitle?: string;
}

function isGoogleDriveUrl(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return lower.includes('drive.google.com') || lower.includes('docs.google.com');
}

function isAccessRestrictedError(message: string | null): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return (
    lower.includes('google drive') ||
    lower.includes('google docs') ||
    lower.includes('quyền truy cập') ||
    lower.includes('http 401') ||
    lower.includes('http 403') ||
    lower.includes('không tải được nội dung từ liên kết')
  );
}

export const InputPanel: React.FC<InputPanelProps> = ({
  onGenerate,
  onCreateDraftLesson,
  onOpenLibrary,
  savedCount = 0,
  onClearError,
  onCancel,
  isGenerating,
  uploadProgress,
  errorMessage,
  currentLessonTitle,
}) => {
  const [sourceMode, setSourceMode] = useState<InputSourceMode>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileCategory, setSelectedFileCategory] = useState<'pdf' | 'docx' | 'image' | null>(null);
  const [pdfStartPage, setPdfStartPage] = useState('');
  const [pdfEndPage, setPdfEndPage] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkPreviewText, setLinkPreviewText] = useState('');
  const [isExtractingLink, setIsExtractingLink] = useState(false);
  const [plainText, setPlainText] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isQuickMenuOpen, setIsQuickMenuOpen] = useState(false);
  const [quickNotice, setQuickNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const linkInputRef = useRef<HTMLInputElement>(null);
  const uploadSectionRef = useRef<HTMLElement>(null);
  const quickMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isQuickMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (quickMenuRef.current && !quickMenuRef.current.contains(event.target as Node)) {
        setIsQuickMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsQuickMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isQuickMenuOpen]);

  const scrollToWorkspace = () => {
    uploadSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleQuickPickLocalFile = () => {
    setIsQuickMenuOpen(false);
    setIsTemplateModalOpen(false);
    setQuickNotice(null);
    setSourceMode('file');
    setLocalError(null);
    setFileError(null);
    onClearError?.();
    fileInputRef.current?.click();
  };

  const handleQuickPasteText = async () => {
    setIsQuickMenuOpen(false);
    setQuickNotice(null);
    setSourceMode('text');
    setLocalError(null);
    setFileError(null);
    onClearError?.();
    try {
      if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        const clip = await navigator.clipboard.readText();
        const cleaned = sanitizePlainText(clip || '');
        if (cleaned.length >= 10) {
          setPlainText(cleaned);
          setQuickNotice('Đã dán nhanh nội dung từ bộ nhớ tạm.');
        }
      }
    } catch {
      // Clipboard permission may be blocked in some browsers; still switch & focus cleanly.
    }
    setTimeout(() => {
      scrollToWorkspace();
      textAreaRef.current?.focus();
    }, 60);
  };

  const handleQuickOpenLink = () => {
    setIsQuickMenuOpen(false);
    setQuickNotice(null);
    setSourceMode('link');
    setLocalError(null);
    setFileError(null);
    onClearError?.();
    setTimeout(() => {
      scrollToWorkspace();
      linkInputRef.current?.focus();
    }, 60);
  };

  const handleQuickOpenTemplate = () => {
    setIsQuickMenuOpen(false);
    setQuickNotice(null);
    setIsTemplateModalOpen(true);
  };

  const handleInsertTemplateOutline = (input: LessonTemplateInput) => {
    const outline = buildTemplateOutlineText(input);
    setSourceMode('text');
    setPlainText(outline);
    setLocalError(null);
    setFileError(null);
    setQuickNotice(null);
    onClearError?.();
    setIsTemplateModalOpen(false);
    setTimeout(() => {
      textAreaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      textAreaRef.current?.focus();
    }, 60);
  };

  const handleCreateDraftFromTemplate = (input: LessonTemplateInput) => {
    setIsTemplateModalOpen(false);
    onCreateDraftLesson?.(input);
  };

  const switchMode = (nextMode: InputSourceMode) => {
    setSourceMode(nextMode);
    setLocalError(null);
    setFileError(null);
    onClearError?.();
  };

  const handleFileChange = (file: File | null, shouldScroll = false) => {
    setFileError(null);
    setLocalError(null);
    setQuickNotice(null);
    setPdfStartPage('');
    setPdfEndPage('');
    onClearError?.();
    if (!file) {
      setSelectedFile(null);
      setSelectedFileCategory(null);
      return;
    }
    const validation = validateUploadedFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });
    if (!validation.valid) {
      setSelectedFile(null);
      setSelectedFileCategory(null);
      setFileError(validation.error || 'Tệp tải lên không hợp lệ.');
      if (shouldScroll) {
        setTimeout(() => scrollToWorkspace(), 60);
      }
      return;
    }
    setSelectedFile(file);
    setSelectedFileCategory(validation.category ?? null);
    setQuickNotice(`Đã chọn tệp "${file.name}". Nhấn "Tạo Giáo án CV 5512" để bắt đầu biên soạn.`);
    if (shouldScroll) {
      setTimeout(() => scrollToWorkspace(), 60);
    }
  };

  const handleExtractLinkPreview = async () => {
    setLocalError(null);
    onClearError?.();
    setLinkPreviewText('');
    const check = validateExternalLessonUrl(linkUrl);
    if (!check.valid) {
      setLocalError(check.error || 'Liên kết không hợp lệ.');
      return;
    }
    setIsExtractingLink(true);
    try {
      const resp = await fetch('/api/extract-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: linkUrl.trim() }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setLocalError(data.error || 'Không đọc được nội dung từ liên kết.');
        return;
      }
      setLinkPreviewText(
        data.hasBinaryPdf
          ? `Đã nhận diện tệp PDF dạng ảnh scan (${data.numPages || '?'} trang) từ liên kết. Sẵn sàng phân tích bằng Gemini Vision.`
          : (data.text || '').slice(0, 600)
      );
    } catch {
      setLocalError('Lỗi kết nối khi kiểm tra liên kết học liệu.');
    } finally {
      setIsExtractingLink(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (sourceMode === 'file') {
      if (!selectedFile) {
        setLocalError('Vui lòng chọn tệp PDF, Word (.docx) hoặc Ảnh có dung lượng ≤ 50 MB.');
        return;
      }
      const check = validateUploadedFile({
        name: selectedFile.name,
        size: selectedFile.size,
        type: selectedFile.type,
      });
      if (!check.valid) {
        setLocalError(check.error || 'Tệp tải lên không hợp lệ.');
        return;
      }

      let startPage: number | undefined;
      let endPage: number | undefined;
      if (check.category === 'pdf') {
        const trimmedStart = pdfStartPage.trim();
        const trimmedEnd = pdfEndPage.trim();
        if (trimmedStart !== '') {
          const parsedStart = Number(trimmedStart);
          if (!Number.isInteger(parsedStart) || parsedStart < 1) {
            setLocalError('Số "Từ trang" phải là số nguyên dương (từ 1 trở lên).');
            return;
          }
          startPage = parsedStart;
        }
        if (trimmedEnd !== '') {
          const parsedEnd = Number(trimmedEnd);
          if (!Number.isInteger(parsedEnd) || parsedEnd < 1) {
            setLocalError('Số "Đến trang" phải là số nguyên dương (từ 1 trở lên).');
            return;
          }
          endPage = parsedEnd;
        }
        if (startPage !== undefined && endPage !== undefined && startPage > endPage) {
          setLocalError('Khoảng trang PDF không hợp lệ: "Từ trang" phải nhỏ hơn hoặc bằng "Đến trang".');
          return;
        }
      }

      await onGenerate({
        mode: 'file',
        file: selectedFile,
        ...(startPage !== undefined ? { startPage } : {}),
        ...(endPage !== undefined ? { endPage } : {}),
      });
      return;
    }

    if (sourceMode === 'link') {
      const check = validateExternalLessonUrl(linkUrl);
      if (!check.valid) {
        setLocalError(check.error || 'Đường dẫn liên kết không hợp lệ.');
        return;
      }
      await onGenerate({
        mode: 'link',
        url: linkUrl.trim(),
      });
      return;
    }

    const sanitized = sanitizePlainText(plainText);
    if (sanitized.length < 20) {
      setLocalError(
        'Nội dung văn bản quá ngắn (hoặc chứa mã không hợp lệ). Vui lòng dán tối thiểu 20 ký tự học liệu.'
      );
      return;
    }
    await onGenerate({
      mode: 'text',
      text: sanitized,
    });
  };

  const activeError = localError || fileError || errorMessage;
  const showDriveLockRecovery = isAccessRestrictedError(activeError);
  const typedGoogleDriveLink = sourceMode === 'link' && isGoogleDriveUrl(linkUrl);

  return (
    <div className="space-y-8">
      {/* Hero Split Section */}
      <section className="bg-white border border-slate-200 rounded-xl">
        <div className="h-1 bg-sky-600 rounded-t-xl" aria-hidden="true" />
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-700">
                <span>Informatics Lesson Studio</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-slate-500 font-medium">Chuẩn Phụ lục IV – CV 5512</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
                Soạn giáo án mọi môn học &amp; học liệu tương tác chuẩn 5512
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                Nạp tệp PDF, Word (.docx), ảnh trang sách, liên kết Google Drive hoặc văn bản thuần cho Toán, Ngữ văn, Tiếng Anh, Khoa học tự nhiên, Xã hội và Tin học. Hệ thống biên soạn đủ 4 hoạt động, học liệu Học sinh, Sách giáo viên và tự động lưu trữ.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div ref={quickMenuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={isQuickMenuOpen}
                  onClick={() => setIsQuickMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                >
                  <FileUp className="w-4 h-4 shrink-0" />
                  <span>Soạn nhanh</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isQuickMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isQuickMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Công cụ soạn giáo án nhanh"
                    className="absolute left-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-30"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleQuickPickLocalFile}
                      className="w-full px-3.5 py-2.5 flex items-start gap-3 text-left hover:bg-sky-50/70 transition-colors cursor-pointer"
                    >
                      <span className="p-1.5 rounded-lg bg-sky-50 text-sky-700 border border-sky-100 shrink-0 mt-0.5">
                        <Upload className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-slate-900">
                          Tải tệp từ máy tính
                        </span>
                        <span className="block text-xs text-slate-500 mt-0.5">
                          Chọn PDF, Word (.docx) hoặc ảnh (≤ 50 MB)
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleQuickOpenTemplate}
                      className="w-full px-3.5 py-2.5 flex items-start gap-3 text-left hover:bg-indigo-50/70 transition-colors cursor-pointer"
                    >
                      <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 shrink-0 mt-0.5">
                        <LayoutTemplate className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-slate-900">
                          Khởi tạo khung giáo án 5512
                        </span>
                        <span className="block text-xs text-slate-500 mt-0.5">
                          Chọn môn, lớp, thời lượng để tạo nhanh đề cương
                        </span>
                      </span>
                    </button>

                    <div className="my-1 border-t border-slate-100" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleQuickPasteText}
                      className="w-full px-3.5 py-2.5 flex items-start gap-3 text-left hover:bg-emerald-50/70 transition-colors cursor-pointer"
                    >
                      <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 shrink-0 mt-0.5">
                        <ClipboardPaste className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-slate-900">
                          Dán văn bản từ bộ nhớ tạm
                        </span>
                        <span className="block text-xs text-slate-500 mt-0.5">
                          Mở ngay ô nhập nội dung bài học
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleQuickOpenLink}
                      className="w-full px-3.5 py-2.5 flex items-start gap-3 text-left hover:bg-amber-50/70 transition-colors cursor-pointer"
                    >
                      <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-100 shrink-0 mt-0.5">
                        <Link2 className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-slate-900">
                          Nhập từ Link / Google Drive
                        </span>
                        <span className="block text-xs text-slate-500 mt-0.5">
                          Lấy học liệu từ đường dẫn công khai
                        </span>
                      </span>
                    </button>
                  </div>
                )}
              </div>
              {onOpenLibrary && savedCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer"
                >
                  <span>Kho lưu trữ ({savedCount})</span>
                </button>
              )}
              {currentLessonTitle && (
                <p className="text-xs text-slate-500 w-full sm:w-auto">
                  Đang mở: <span className="font-medium text-slate-700">{currentLessonTitle}</span>
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200 rounded-b-xl lg:rounded-bl-none lg:rounded-br-xl overflow-hidden">
            {!heroImgFailed ? (
              <img
                src="/src/assets/images/hero_multisubject_teacher_1797786765899.jpg"
                alt="Bàn soạn giáo án đa môn học gồm sổ kế hoạch bài dạy, sách Toán, Lịch sử, Sinh học, Ngữ văn, quả địa cầu và dụng cụ học tập"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full lg:h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-100 text-slate-600">
                <BookOpen className="w-10 h-10 text-sky-700 mb-3" />
                <p className="text-sm font-semibold text-slate-800">
                  Không gian biên soạn Giáo án 5512
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Tích hợp Giáo án · Học sinh · Giáo viên
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Input Workspace Card */}
      <section
        ref={uploadSectionRef}
        aria-labelledby="input-panel-heading"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2
              id="input-panel-heading"
              className="font-display text-xl font-bold text-slate-900"
            >
              Nạp học liệu để tạo giáo án mới
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Hỗ trợ tệp đến 50 MB (chia nhỏ {CHUNK_SIZE_BYTES / (1024 * 1024)} MB/phần + Gemini Files API) và lọc sạch mã độc XSS.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Chọn định dạng học liệu"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sourceMode === 'file'}
              onClick={() => switchMode('file')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sourceMode === 'file'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>Tải tệp (PDF / DOCX / Ảnh)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sourceMode === 'link'}
              onClick={() => switchMode('link')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sourceMode === 'link'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Link / Google Drive</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sourceMode === 'text'}
              onClick={() => switchMode('text')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sourceMode === 'text'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Văn bản thuần</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <input
            ref={fileInputRef}
            id="lesson-file-upload"
            type="file"
            accept=".pdf,.docx,.png,.jpg,.jpeg,.webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg,image/webp"
            onChange={(e) => {
              handleFileChange(e.target.files?.[0] ?? null, true);
              e.currentTarget.value = '';
            }}
            className="sr-only"
          />

          {sourceMode === 'file' && (
            <div className="space-y-3">
              <label
                htmlFor="lesson-file-upload"
                className="block text-sm font-medium text-slate-700"
              >
                Chọn tệp PDF, Word (.docx) hoặc Hình ảnh (PNG, JPG, WEBP)
              </label>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files?.[0] ?? null;
                  handleFileChange(dropped);
                }}
                className="border border-dashed border-slate-300 rounded-xl p-8 text-center bg-slate-50/70 hover:bg-slate-50 transition-colors"
              >
                <Upload className="w-8 h-8 text-sky-700 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-800">
                  Kéo thả tệp vào đây hoặc{' '}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-sky-700 font-semibold underline underline-offset-2 hover:text-sky-800 cursor-pointer"
                  >
                    chọn từ máy tính
                  </button>
                </p>
                <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
                  PDF (bóc tách văn bản hoặc Gemini Files API cho file lớn/scan) · Word .docx · Ảnh PNG/JPG/WEBP — Tối đa{' '}
                  {MAX_UPLOAD_BYTES / (1024 * 1024)} MB
                </p>

                {selectedFile && (
                  <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="truncate max-w-xs">{selectedFile.name}</span>
                    <span className="tabular-nums text-emerald-700">
                      ({formatBytesVi(selectedFile.size)})
                    </span>
                    <span className="text-emerald-700">
                      ·{' '}
                      {selectedFileCategory === 'pdf'
                        ? selectedFile.size > LARGE_PDF_FILES_API_THRESHOLD_BYTES
                          ? `Chia nhỏ ${CHUNK_SIZE_BYTES / (1024 * 1024)} MB/phần → Gemini Files API`
                          : 'Bóc tách văn bản PDF (tự chuyển Files API nếu là bản scan)'
                        : selectedFileCategory === 'docx'
                          ? 'Chia nhỏ & bóc tách văn bản Word (.docx)'
                          : 'Tải lên Gemini Files API (Vision OCR)'}
                    </span>
                  </div>
                )}
              </div>

              {selectedFile && selectedFileCategory === 'pdf' && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Khoảng trang PDF (tùy chọn)
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Để trống nếu muốn đọc toàn bộ tài liệu (tối đa 60 trang). Nhập số trang cụ thể để trích xuất đúng bài học cần soạn.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="pdf-start-page"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Từ trang
                      </label>
                      <input
                        id="pdf-start-page"
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        value={pdfStartPage}
                        onChange={(e) => {
                          setPdfStartPage(e.target.value);
                          if (localError) setLocalError(null);
                        }}
                        placeholder="Ví dụ: 1"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600 tabular-nums"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="pdf-end-page"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Đến trang
                      </label>
                      <input
                        id="pdf-end-page"
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        value={pdfEndPage}
                        onChange={(e) => {
                          setPdfEndPage(e.target.value);
                          if (localError) setLocalError(null);
                        }}
                        placeholder="Ví dụ: 12"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600 tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {sourceMode === 'link' && (
            <div className="space-y-3">
              <label
                htmlFor="lesson-url-input"
                className="block text-sm font-medium text-slate-700"
              >
                Đường dẫn trang học liệu hoặc Google Docs / Google Drive công khai
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  ref={linkInputRef}
                  id="lesson-url-input"
                  type="url"
                  value={linkUrl}
                  onChange={(e) => {
                    setLinkUrl(e.target.value);
                    if (localError) setLocalError(null);
                  }}
                  placeholder="https://docs.google.com/document/d/... hoặc https://..."
                  className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                />
                <button
                  type="button"
                  onClick={handleExtractLinkPreview}
                  disabled={isExtractingLink || !linkUrl.trim()}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isExtractingLink ? 'Đang kiểm tra...' : 'Kiểm tra liên kết'}
                </button>
              </div>
              <div
                className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                  typedGoogleDriveLink
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <p className="font-semibold">
                  {typedGoogleDriveLink
                    ? 'Lưu ý quan trọng khi dùng liên kết Google Drive / Google Docs:'
                    : 'Hướng dẫn nạp từ Link / Google Drive:'}
                </p>
                <p className="mt-1">
                  Tệp phải được bật chế độ chia sẻ công khai <span className="font-medium">&ldquo;Bất kỳ ai có đường liên kết đều xem được&rdquo;</span>. Nếu liên kết đang khóa quyền truy cập nội bộ, hệ thống không thể đọc được — khi đó hãy{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('file')}
                    className="font-semibold text-sky-700 hover:text-sky-800 underline underline-offset-2 cursor-pointer"
                  >
                    tải tệp PDF/DOCX từ máy lên
                  </button>{' '}
                  hoặc{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('text')}
                    className="font-semibold text-sky-700 hover:text-sky-800 underline underline-offset-2 cursor-pointer"
                  >
                    dán trực tiếp văn bản
                  </button>
                  .
                </p>
              </div>
              {linkPreviewText && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900">Bản xem trước trích xuất: </span>
                  {linkPreviewText}
                </div>
              )}
            </div>
          )}

          {sourceMode === 'text' && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="lesson-plain-text"
                  className="block text-sm font-medium text-slate-700"
                >
                  Dán nội dung bài học hoặc đề cương sách giáo khoa
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPlainText(SAMPLE_LESSON_16_RAW_TEXT);
                      setLocalError(null);
                    }}
                    className="text-xs font-semibold text-sky-700 hover:text-sky-800 underline underline-offset-2 cursor-pointer"
                  >
                    Chèn đề cương mẫu Bài 16
                  </button>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {plainText.length.toLocaleString('vi-VN')} ký tự
                  </span>
                </div>
              </div>
              <textarea
                ref={textAreaRef}
                id="lesson-plain-text"
                rows={8}
                value={plainText}
                onChange={(e) => setPlainText(e.target.value)}
                placeholder="Dán văn bản nội dung bài học tại đây (ví dụ: mục tiêu, nội dung chính, câu hỏi luyện tập...). Mọi thẻ HTML/script sẽ tự động được làm sạch."
                className="w-full px-3.5 py-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600 leading-relaxed"
              />
            </div>
          )}

          {quickNotice && !activeError && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs sm:text-sm text-emerald-900"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{quickNotice}</span>
              </span>
              <button
                type="button"
                onClick={() => setQuickNotice(null)}
                aria-label="Đóng thông báo"
                className="text-emerald-700 hover:text-emerald-900 p-0.5 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeError && (
            <div
              role="alert"
              className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-900 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  {showDriveLockRecovery && (
                    <p className="font-semibold text-red-900">
                      Cảnh báo: Không thể truy cập liên kết (có thể đang bị khóa quyền trên Google Drive)
                    </p>
                  )}
                  <p className="text-red-800 leading-relaxed">{activeError}</p>
                </div>
              </div>

              {showDriveLockRecovery && (
                <div className="pl-6 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => switchMode('file')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-red-200 hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5 text-sky-700" />
                    <span>Chuyển sang Tải file PDF / Word</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('text')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-red-200 hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-sky-700" />
                    <span>Chuyển sang Dán văn bản</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {isGenerating && uploadProgress && (
            <div
              aria-live="polite"
              className="p-4 bg-sky-50 border border-sky-200 rounded-lg space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3 text-xs font-medium text-sky-950">
                <span className="flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-700 shrink-0" />
                  <span>{uploadProgress.message}</span>
                </span>
                <span className="tabular-nums font-semibold text-sky-800 shrink-0">
                  {Math.min(100, Math.max(0, Math.round(uploadProgress.percent)))}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Tiến trình tải và xử lý học liệu"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(100, Math.max(0, Math.round(uploadProgress.percent)))}
                className="w-full h-2 bg-sky-100 rounded-full overflow-hidden"
              >
                <div
                  className="h-full bg-sky-700 transition-all duration-200 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(4, uploadProgress.percent))}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-sky-800/80">
                <span>
                  {uploadProgress.phase === 'uploading'
                    ? 'Tải nhị phân chia nhỏ (không phình dung lượng Base64)'
                    : uploadProgress.phase === 'gemini_upload' ||
                        uploadProgress.phase === 'gemini_processing'
                      ? 'Sử dụng Gemini Files API · Tự động kiểm tra trạng thái ACTIVE'
                      : uploadProgress.phase === 'extracting'
                        ? 'Trích xuất văn bản an toàn trên máy chủ'
                        : 'Đang hoàn tất giáo án CV 5512 & tự dọn tệp tạm'}
                </span>
                {onCancel && (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="inline-flex items-center gap-1 font-semibold text-red-700 hover:text-red-800 underline underline-offset-2 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    <span>Hủy</span>
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Hỗ trợ tệp ≤ 50 MB · Tải chia nhỏ 3 MB · Gemini Files API · Lọc sạch XSS</span>
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {uploadProgress
                      ? `Đang xử lý (${Math.round(uploadProgress.percent)}%)...`
                      : 'Đang chuyển đổi bằng Gemini...'}
                  </span>
                </>
              ) : (
                <span>Tạo Giáo án CV 5512</span>
              )}
            </button>
          </div>
        </form>
      </section>

      <QuickTemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onInsertOutline={handleInsertTemplateOutline}
        onCreateDraft={handleCreateDraftFromTemplate}
        onPickLocalFile={handleQuickPickLocalFile}
      />
    </div>
  );
};
