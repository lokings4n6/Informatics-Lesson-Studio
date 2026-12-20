import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ArrowLeft, FolderArchive } from 'lucide-react';
import { ActiveWorkspaceTab, Header } from './components/Header';
import { GeneratePayload, InputPanel } from './components/InputPanel';
import { LessonBuilder } from './components/LessonBuilder';
import { LessonLibraryView } from './components/LessonLibraryView';
import { StudentView } from './components/StudentView';
import { TeacherView } from './components/TeacherView';
import { LESSON_12_GRAPHICS } from './data/lesson12Graphics';
import { SAMPLE_LESSON_16 } from './data/sampleLesson16';
import { GeneratedLessonBundle, LessonPlan5512 } from './types/lesson';
import {
  cancelServerUpload,
  splitNdjsonBuffer,
  uploadFileInChunks,
  UploadProgressInfo,
} from './utils/chunkedUpload';
import {
  duplicateLessonInArchive,
  loadActiveLessonIdFromStorage,
  loadArchiveFromStorage,
  loadPreseededIdsFromStorage,
  mergePreseededLessons,
  removeLessonFromArchive,
  renameLessonInArchive,
  saveActiveLessonIdToStorage,
  saveArchiveToStorage,
  savePreseededIdsToStorage,
  SavedLessonRecord,
  upsertLessonInArchive,
} from './utils/lessonArchive';
import { generateLessonMarkdown, generateWordDocHtml } from './utils/exportDoc';
import { buildDraftLessonBundle, LessonTemplateInput } from './utils/lessonTemplate';

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slugifyLessonFilename(name: string): string {
  return (
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase()
      .slice(0, 60) || 'giao-an-5512'
  );
}

const PRESEEDED_LESSONS: GeneratedLessonBundle[] = [LESSON_12_GRAPHICS];

export default function App() {
  const initialBootstrap = useMemo(() => {
    const rawExisting = loadArchiveFromStorage();
    const existing = rawExisting.map((item) => {
      if (
        item.id === LESSON_12_GRAPHICS.id &&
        item.student?.pythonLabs?.some((lab) => lab.id === 'lab-svg-flag')
      ) {
        return {
          ...item,
          student: LESSON_12_GRAPHICS.student,
        };
      }
      return item;
    });
    const seededIds = loadPreseededIdsFromStorage();
    const merged = mergePreseededLessons(existing, PRESEEDED_LESSONS, seededIds);
    const storedId = loadActiveLessonIdFromStorage();
    const nextActiveId =
      merged.newlySeededIds.length > 0
        ? merged.newlySeededIds[0]
        : storedId && merged.archive.some((item) => item.id === storedId)
          ? storedId
          : merged.archive[0]?.id ?? null;
    return { ...merged, nextActiveId };
  }, []);

  const [activeTab, setActiveTab] = useState<ActiveWorkspaceTab>(() =>
    initialBootstrap.newlySeededIds.length > 0 ? 'library' : 'input'
  );
  const [savedLessons, setSavedLessons] = useState<SavedLessonRecord[]>(
    () => initialBootstrap.archive
  );
  const [activeLessonId, setActiveLessonId] = useState<string | null>(
    () => initialBootstrap.nextActiveId
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgressInfo | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeUploadIdRef = useRef<string | null>(null);

  const lessonBundle = useMemo<GeneratedLessonBundle | null>(() => {
    if (!activeLessonId) return null;
    return savedLessons.find((item) => item.id === activeLessonId) ?? null;
  }, [savedLessons, activeLessonId]);

  const isCurrentLessonSaved = Boolean(
    lessonBundle && savedLessons.some((item) => item.id === lessonBundle.id)
  );

  // Record pre-seeded IDs once so deleting a pre-seeded lesson is respected across reloads
  useEffect(() => {
    if (initialBootstrap.newlySeededIds.length > 0) {
      savePreseededIdsToStorage(initialBootstrap.seededIds);
    }
  }, [initialBootstrap]);

  // Persist saved archive & active lesson selection to localStorage
  useEffect(() => {
    const result = saveArchiveToStorage(savedLessons);
    if (!result.ok && result.isQuotaExceeded) {
      setErrorMessage(result.warningMessage);
    }
  }, [savedLessons]);

  useEffect(() => {
    saveActiveLessonIdToStorage(activeLessonId);
  }, [activeLessonId]);

  // Support ?autostart=1 to jump directly into the sample lesson workspace
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setSavedLessons((prev) => upsertLessonInArchive(prev, SAMPLE_LESSON_16, { isSample: true }));
      setActiveLessonId(SAMPLE_LESSON_16.id);
      setActiveTab('lesson');
    }
  }, []);

  const handleLoadSampleLesson = () => {
    setErrorMessage(null);
    setUploadProgress(null);
    setSavedLessons((prev) => upsertLessonInArchive(prev, SAMPLE_LESSON_16, { isSample: true }));
    setActiveLessonId(SAMPLE_LESSON_16.id);
    setActiveTab('lesson');
  };

  const handleCreateDraftLesson = (input: LessonTemplateInput) => {
    setErrorMessage(null);
    setUploadProgress(null);
    const draft = buildDraftLessonBundle(input);
    setSavedLessons((prev) => upsertLessonInArchive(prev, draft));
    setActiveLessonId(draft.id);
    setActiveTab('lesson');
  };

  const handleSaveCurrentLesson = () => {
    if (!lessonBundle) return;
    setSavedLessons((prev) => upsertLessonInArchive(prev, lessonBundle));
  };

  const handleUpdateCurrentLessonPlan = (updatedPlan: LessonPlan5512) => {
    if (!lessonBundle) return;
    const updatedBundle: GeneratedLessonBundle = {
      ...lessonBundle,
      lessonPlan: updatedPlan,
    };
    setSavedLessons((prev) => upsertLessonInArchive(prev, updatedBundle));
  };

  const handleExportCurrentWord = () => {
    if (!lessonBundle) return;
    const html = generateWordDocHtml(lessonBundle.lessonPlan);
    const filename = `${slugifyLessonFilename(lessonBundle.lessonPlan.tenBaiHoc)}.doc`;
    triggerDownload(html, filename, 'application/msword;charset=utf-8');
  };

  const handleExportCurrentMarkdown = () => {
    if (!lessonBundle) return;
    const md = generateLessonMarkdown(lessonBundle.lessonPlan);
    const filename = `${slugifyLessonFilename(lessonBundle.lessonPlan.tenBaiHoc)}.md`;
    triggerDownload(md, filename, 'text/markdown;charset=utf-8');
  };

  const handlePrintCurrentLesson = () => {
    if (!lessonBundle) return;
    if (activeTab !== 'lesson') {
      setActiveTab('lesson');
      setTimeout(() => window.print(), 160);
    } else {
      window.print();
    }
  };

  const handleBackupArchiveJson = () => {
    if (savedLessons.length === 0) return;
    const payload = JSON.stringify(
      {
        app: 'Informatics Lesson Studio',
        exportedAt: new Date().toISOString(),
        lessons: savedLessons,
      },
      null,
      2
    );
    const filename = `informatics-lesson-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    triggerDownload(payload, filename, 'application/json;charset=utf-8');
  };

  const handleOpenSavedLesson = (id: string, targetTab: ActiveWorkspaceTab) => {
    setErrorMessage(null);
    setActiveLessonId(id);
    setActiveTab(targetTab);
  };

  const handleRenameSavedLesson = (id: string, newTitle: string) => {
    setSavedLessons((prev) => renameLessonInArchive(prev, id, newTitle));
  };

  const handleDuplicateSavedLesson = (id: string) => {
    setSavedLessons((prev) => duplicateLessonInArchive(prev, id));
  };

  const handleDeleteSavedLesson = (id: string) => {
    setSavedLessons((prev) => {
      const next = removeLessonFromArchive(prev, id);
      if (activeLessonId === id) {
        setActiveLessonId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handleImportLessons = (imported: SavedLessonRecord[]) => {
    setSavedLessons((prev) => {
      let merged = [...prev];
      for (let i = imported.length - 1; i >= 0; i--) {
        merged = upsertLessonInArchive(merged, imported[i], {
          isSample: imported[i].isSample,
          nowIso: imported[i].savedAt,
        });
      }
      return merged;
    });
    if (imported[0]?.id) {
      setActiveLessonId(imported[0].id);
    }
  };

  const handleCancelGeneration = () => {
    abortControllerRef.current?.abort();
    if (activeUploadIdRef.current) {
      cancelServerUpload(activeUploadIdRef.current);
      activeUploadIdRef.current = null;
    }
    setIsGenerating(false);
    setUploadProgress(null);
  };

  const handleGenerateLesson = async (payload: GeneratePayload) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    activeUploadIdRef.current = null;

    setIsGenerating(true);
    setErrorMessage(null);
    setUploadProgress(null);

    try {
      let requestBody: Record<string, unknown>;

      if (payload.mode === 'file' && payload.file) {
        const uploaded = await uploadFileInChunks(payload.file, {
          signal: controller.signal,
          onSessionCreated: (uploadId) => {
            activeUploadIdRef.current = uploadId;
          },
          onProgress: (info) => setUploadProgress(info),
        });
        requestBody = {
          mode: 'upload',
          uploadId: uploaded.uploadId,
          ...(typeof payload.startPage === 'number' ? { startPage: payload.startPage } : {}),
          ...(typeof payload.endPage === 'number' ? { endPage: payload.endPage } : {}),
        };
      } else if (payload.mode === 'link') {
        setUploadProgress({
          phase: 'extracting',
          percent: 25,
          message: 'Đang kết nối và kiểm tra liên kết học liệu...',
        });
        requestBody = {
          mode: 'link',
          url: payload.url,
        };
      } else {
        setUploadProgress({
          phase: 'generating',
          percent: 45,
          message: 'Đang gửi nội dung văn bản để biên soạn giáo án...',
        });
        requestBody = {
          mode: 'text',
          text: payload.text,
        };
      }

      const resp = await fetch('/api/generate-lesson', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-stream-progress': '1',
        },
        signal: controller.signal,
        body: JSON.stringify(requestBody),
      });

      const contentType = (resp.headers.get('content-type') || '').toLowerCase();

      if (!resp.ok && !contentType.includes('application/x-ndjson')) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(
          errData?.error ||
            (resp.status === 413
              ? 'Tài liệu vượt quá giới hạn gói tin (413). Vui lòng thử lại qua chế độ tải tệp chia nhỏ.'
              : `Không thể tạo giáo án từ học liệu đã cung cấp (HTTP ${resp.status}).`)
        );
      }

      let finalBundle: GeneratedLessonBundle | null = null;

      if (contentType.includes('application/x-ndjson') && resp.body) {
        const reader = resp.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const { lines, remainder } = splitNdjsonBuffer(buffer);
          buffer = remainder;

          for (const line of lines) {
            let evt: any;
            try {
              evt = JSON.parse(line);
            } catch {
              continue;
            }
            if (evt.type === 'progress') {
              setUploadProgress({
                phase: evt.phase,
                percent: Number(evt.percent) || 50,
                message: evt.message || 'Đang xử lý học liệu...',
              });
            } else if (evt.type === 'error') {
              throw new Error(evt.error || 'Có lỗi xảy ra khi xử lý giáo án.');
            } else if (evt.type === 'result' && evt.data) {
              finalBundle = evt.data as GeneratedLessonBundle;
            }
          }
        }

        if (buffer.trim()) {
          let tail: any = null;
          try {
            tail = JSON.parse(buffer.trim());
          } catch {
            tail = null;
          }
          if (tail?.type === 'error') {
            throw new Error(tail.error || 'Có lỗi xảy ra khi xử lý giáo án.');
          }
          if (tail?.type === 'result' && tail.data) {
            finalBundle = tail.data as GeneratedLessonBundle;
          }
        }
      } else {
        const data = await resp.json();
        finalBundle = data as GeneratedLessonBundle;
      }

      if (!finalBundle) {
        throw new Error('Máy chủ không trả về dữ liệu giáo án hoàn chỉnh.');
      }

      setUploadProgress({
        phase: 'done',
        percent: 100,
        message: 'Hoàn tất biên soạn và đã lưu vào kho lưu trữ.',
      });
      setSavedLessons((prev) => upsertLessonInArchive(prev, finalBundle!));
      setActiveLessonId(finalBundle.id);
      setActiveTab('lesson');
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setErrorMessage('Đã hủy quá trình tải lên và xử lý tệp.');
      } else {
        setErrorMessage(
          err?.message || 'Đã có lỗi xảy ra khi kết nối máy chủ chuyển đổi giáo án.'
        );
      }
    } finally {
      activeUploadIdRef.current = null;
      abortControllerRef.current = null;
      setIsGenerating(false);
      setUploadProgress(null);
    }
  };

  const renderMissingLessonPrompt = () => (
    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-xl mx-auto space-y-4">
      <BookOpen className="w-10 h-10 text-sky-700 mx-auto" />
      <h2 className="font-display text-xl font-bold text-slate-900">
        Chưa có giáo án nào đang mở
      </h2>
      <p className="text-sm text-slate-600 leading-relaxed">
        Hãy tạo giáo án mới từ học liệu, mở lại bài cũ trong Kho lưu trữ, hoặc dùng thử ngay bài mẫu Tin học 10 – Bài 16.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={handleLoadSampleLesson}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors cursor-pointer"
        >
          Mở bài mẫu 16
        </button>
        {savedLessons.length > 0 && (
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-teal-800 bg-teal-50 border border-teal-200 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer"
          >
            <FolderArchive className="w-4 h-4" />
            <span>Mở Lưu trữ ({savedLessons.length})</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setActiveTab('input')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về Soạn mới</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLoadSampleLesson={handleLoadSampleLesson}
        savedCount={savedLessons.length}
        activeLessonTitle={lessonBundle?.lessonPlan.tenBaiHoc}
        onExportWord={handleExportCurrentWord}
        onExportMarkdown={handleExportCurrentMarkdown}
        onPrintPdf={handlePrintCurrentLesson}
        onBackupJson={handleBackupArchiveJson}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeTab !== 'input' && errorMessage && (
          <div
            role="alert"
            className="no-print mb-6 bg-amber-50 border border-amber-300 text-amber-950 rounded-xl px-4 py-3 flex items-start justify-between gap-3 text-sm"
          >
            <p className="leading-relaxed">{errorMessage}</p>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs font-semibold text-amber-900 hover:text-amber-700 underline shrink-0 cursor-pointer"
            >
              Đóng
            </button>
          </div>
        )}
        {activeTab === 'input' && (
          <InputPanel
            onGenerate={handleGenerateLesson}
            onLoadSampleLesson={handleLoadSampleLesson}
            onCreateDraftLesson={handleCreateDraftLesson}
            onOpenLibrary={() => setActiveTab('library')}
            savedCount={savedLessons.length}
            onClearError={() => setErrorMessage(null)}
            onCancel={handleCancelGeneration}
            isGenerating={isGenerating}
            uploadProgress={uploadProgress}
            errorMessage={errorMessage}
            currentLessonTitle={lessonBundle?.lessonPlan.tenBaiHoc}
          />
        )}

        {activeTab === 'lesson' &&
          (lessonBundle ? (
            <LessonBuilder
              plan={lessonBundle.lessonPlan}
              sourceTitle={lessonBundle.sourceTitle}
              isSaved={isCurrentLessonSaved}
              onSaveToLibrary={handleSaveCurrentLesson}
              onUpdatePlan={handleUpdateCurrentLessonPlan}
            />
          ) : (
            renderMissingLessonPrompt()
          ))}

        {activeTab === 'student' &&
          (lessonBundle ? (
            <StudentView
              lessonPlan={lessonBundle.lessonPlan}
              student={lessonBundle.student}
            />
          ) : (
            renderMissingLessonPrompt()
          ))}

        {activeTab === 'teacher' &&
          (lessonBundle ? (
            <TeacherView
              lessonPlan={lessonBundle.lessonPlan}
              teacher={lessonBundle.teacher}
            />
          ) : (
            renderMissingLessonPrompt()
          ))}

        {activeTab === 'library' && (
          <LessonLibraryView
            lessons={savedLessons}
            activeLessonId={activeLessonId}
            onOpenLesson={handleOpenSavedLesson}
            onRenameLesson={handleRenameSavedLesson}
            onDuplicateLesson={handleDuplicateSavedLesson}
            onDeleteLesson={handleDeleteSavedLesson}
            onImportLessons={handleImportLessons}
            onCreateNew={() => setActiveTab('input')}
            onLoadSampleLesson={handleLoadSampleLesson}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            <strong className="font-semibold text-slate-700">Informatics Lesson Studio</strong> · Soạn &amp; lưu trữ giáo án chuẩn Phụ lục IV – Công văn 5512
          </span>
          <span>Hỗ trợ tải tệp đến 50 MB · Xuất Word UTF-8, Markdown và in PDF khổ A4</span>
        </div>
      </footer>
    </div>
  );
}
