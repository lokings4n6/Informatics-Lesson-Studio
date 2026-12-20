import React, { useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Check,
  Copy,
  Download,
  FileText,
  FolderArchive,
  GraduationCap,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  computeArchiveStats,
  filterLessonsInArchive,
  getSourceTypeLabel,
  parseImportedArchiveJson,
  SavedLessonRecord,
} from '../utils/lessonArchive';
import { ActiveWorkspaceTab } from './Header';

interface LessonLibraryViewProps {
  lessons: SavedLessonRecord[];
  activeLessonId: string | null;
  onOpenLesson: (id: string, targetTab: ActiveWorkspaceTab) => void;
  onRenameLesson: (id: string, newTitle: string) => void;
  onDuplicateLesson: (id: string) => void;
  onDeleteLesson: (id: string) => void;
  onImportLessons: (imported: SavedLessonRecord[]) => void;
  onCreateNew: () => void;
  onLoadSampleLesson: () => void;
}

const GRADE_FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: '10', label: 'Lớp 10' },
  { id: '11', label: 'Lớp 11' },
  { id: '12', label: 'Lớp 12' },
  { id: 'other', label: 'Khác' },
];

const SOURCE_ACCENTS: Record<SavedLessonRecord['sourceType'], { bar: string; text: string }> = {
  pdf: { bar: 'bg-rose-500', text: 'text-rose-700' },
  docx: { bar: 'bg-indigo-500', text: 'text-indigo-700' },
  image: { bar: 'bg-violet-500', text: 'text-violet-700' },
  link: { bar: 'bg-sky-500', text: 'text-sky-700' },
  text: { bar: 'bg-teal-500', text: 'text-teal-700' },
  sample: { bar: 'bg-emerald-500', text: 'text-emerald-700' },
};

function formatSavedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Vừa lưu';
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const LessonLibraryView: React.FC<LessonLibraryViewProps> = ({
  lessons,
  activeLessonId,
  onOpenLesson,
  onRenameLesson,
  onDuplicateLesson,
  onDeleteLesson,
  onImportLessons,
  onCreateNew,
  onLoadSampleLesson,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const filteredLessons = useMemo(
    () => filterLessonsInArchive(lessons, searchQuery, gradeFilter),
    [lessons, searchQuery, gradeFilter]
  );

  const archiveStats = useMemo(() => computeArchiveStats(lessons), [lessons]);

  const startRename = (lesson: SavedLessonRecord) => {
    setEditingId(lesson.id);
    setDraftTitle(lesson.lessonPlan.tenBaiHoc);
    setConfirmDeleteId(null);
  };

  const commitRename = (id: string) => {
    if (draftTitle.trim()) {
      onRenameLesson(id, draftTitle.trim());
      setStatusNotice({ type: 'ok', text: 'Đã cập nhật tên giáo án trong kho lưu trữ.' });
    }
    setEditingId(null);
    setDraftTitle('');
  };

  const handleExportBackup = () => {
    if (lessons.length === 0) {
      setStatusNotice({ type: 'err', text: 'Chưa có giáo án nào để xuất bản sao lưu.' });
      return;
    }
    const payload = JSON.stringify(
      {
        app: 'Informatics Lesson Studio',
        exportedAt: new Date().toISOString(),
        lessons,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `informatics-lesson-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusNotice({ type: 'ok', text: `Đã xuất bản sao lưu ${lessons.length} giáo án (JSON).` });
  };

  const handleImportFile = async (file: File | null) => {
    if (!file) return;
    setStatusNotice(null);
    try {
      if (file.size > 20 * 1024 * 1024) {
        throw new Error('Tệp sao lưu JSON quá lớn (tối đa 20 MB).');
      }
      const text = await file.text();
      const imported = parseImportedArchiveJson(text);
      onImportLessons(imported);
      setStatusNotice({
        type: 'ok',
        text: `Đã nhập thành công ${imported.length} giáo án vào kho lưu trữ.`,
      });
    } catch (err: any) {
      setStatusNotice({
        type: 'err',
        text: err?.message || 'Không thể đọc tệp JSON sao lưu.',
      });
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Teal-accented Archive Header */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="h-1 bg-teal-600" aria-hidden="true" />
        <div className="p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
              <FolderArchive className="w-4 h-4" />
              <span>Kho lưu trữ cá nhân</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500 font-medium tabular-nums">
                {lessons.length} giáo án đã lưu trên trình duyệt
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Giáo án đã tạo
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              Mọi giáo án bạn tạo đều tự động lưu tại đây. Mở lại nhanh để chỉnh sửa, dạy học, hoặc xuất tệp sao lưu JSON để dùng ở máy tính khác.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={(e) => handleImportFile(e.target.files?.[0] ?? null)}
              className="sr-only"
              aria-label="Chọn tệp sao lưu JSON"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-4 h-4 text-teal-700" />
              <span>Nhập JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 text-teal-700" />
              <span>Sao lưu JSON</span>
            </button>
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Soạn giáo án mới</span>
            </button>
          </div>
        </div>

        {/* Compact Archive Statistics Bar */}
        <div
          aria-label="Thống kê kho giáo án"
          data-testid="archive-stats-bar"
          className="px-6 sm:px-7 py-3.5 bg-slate-50/50 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600">Tổng số giáo án</span>
            <span className="text-sm font-bold text-teal-800 tabular-nums">
              {archiveStats.total} bài
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-medium text-slate-600">Khối lớp</span>
            <div className="flex items-center gap-1.5 text-xs font-semibold tabular-nums">
              <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-800 border border-sky-200/80">
                10: {archiveStats.byGrade.grade10}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200/80">
                11: {archiveStats.byGrade.grade11}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-violet-50 text-violet-800 border border-violet-200/80">
                12: {archiveStats.byGrade.grade12}
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-medium text-slate-600">Định hướng</span>
            <div className="flex items-center gap-1.5 text-xs font-semibold tabular-nums">
              <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200/80">
                ICT: {archiveStats.byOrientation.ict}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200/80">
                CS: {archiveStats.byOrientation.cs}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                Chung: {archiveStats.byOrientation.chung}
              </span>
            </div>
          </div>
        </div>

        {/* Search & Grade Filter Bar */}
        {lessons.length > 0 && (
          <div className="px-6 sm:px-7 py-4 bg-slate-50/80 border-t border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên bài học, bộ sách, nguồn tệp..."
                aria-label="Tìm kiếm giáo án đã lưu"
                className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>

            <div
              role="group"
              aria-label="Lọc theo khối lớp"
              className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start md:self-auto"
            >
              {GRADE_FILTERS.map((grade) => {
                const active = gradeFilter === grade.id;
                return (
                  <button
                    key={grade.id}
                    type="button"
                    onClick={() => setGradeFilter(grade.id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-teal-800 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {grade.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {statusNotice && (
        <div
          role={statusNotice.type === 'err' ? 'alert' : 'status'}
          className={`px-4 py-2.5 rounded-lg border text-xs font-medium flex items-center justify-between gap-3 ${
            statusNotice.type === 'err'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-teal-50 border-teal-200 text-teal-900'
          }`}
        >
          <span>{statusNotice.text}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Empty State */}
      {lessons.length === 0 ? (
        <section className="bg-white border border-dashed border-slate-300 rounded-xl p-10 sm:p-14 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto">
            <FolderArchive className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Kho lưu trữ đang trống
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Hãy tạo giáo án đầu tiên từ PDF, Word, hình ảnh hoặc mở bài mẫu Tin học 10 – Bài 16 để tự động lưu vào kho.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Soạn giáo án mới</span>
            </button>
            <button
              type="button"
              onClick={onLoadSampleLesson}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Thêm bài mẫu Tin học 10 – Bài 16</span>
            </button>
          </div>
        </section>
      ) : filteredLessons.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800">
            Không tìm thấy giáo án phù hợp với từ khóa hoặc khối lớp đã chọn.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setGradeFilter('all');
            }}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 underline underline-offset-2 cursor-pointer"
          >
            Xóa bộ lọc tìm kiếm
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredLessons.map((item) => {
            const accent = SOURCE_ACCENTS[item.sourceType] ?? SOURCE_ACCENTS.text;
            const isActive = item.id === activeLessonId;
            const isEditing = editingId === item.id;
            const isConfirmingDelete = confirmDeleteId === item.id;

            return (
              <article
                key={item.id}
                className={`bg-white border rounded-xl overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-sm ${
                  isActive ? 'border-teal-500 ring-1 ring-teal-500/30' : 'border-slate-200'
                }`}
              >
                <div>
                  {/* Color strip by source type */}
                  <div className={`h-1 w-full ${accent.bar}`} aria-hidden="true" />

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-semibold ${accent.text}`}>
                        {getSourceTypeLabel(item.sourceType)} · Lớp {item.lessonPlan.lop || '—'}
                      </span>
                      <span className="text-slate-500 tabular-nums">
                        {item.lessonPlan.thoiLuongPhut} phút
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(item.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          aria-label="Nhập tên giáo án mới"
                          className="flex-1 min-w-0 px-2.5 py-1.5 text-sm font-semibold bg-white border border-teal-500 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(item.id)}
                          aria-label="Lưu tên mới"
                          className="p-1.5 rounded-md bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Hủy đổi tên"
                          className="p-1.5 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <h2 className="font-display text-base font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.75rem]">
                        {item.lessonPlan.tenBaiHoc}
                      </h2>
                    )}

                    <div className="space-y-1 text-xs text-slate-500">
                      <p className="truncate">
                        {item.lessonPlan.monHoc} · {item.lessonPlan.boSach}
                      </p>
                      <p className="tabular-nums">
                        Lưu lúc: {formatSavedDate(item.savedAt)}
                        {isActive && (
                          <span className="ml-2 font-semibold text-teal-700">· Đang mở</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Color-coded quick-open footer + management actions */}
                <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 space-y-2.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenLesson(item.id, 'lesson')}
                      className="inline-flex items-center justify-center gap-1 py-1.5 px-2 text-xs font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200/80 hover:bg-indigo-100 rounded-md transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span>Giáo án</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(item.id, 'student')}
                      className="inline-flex items-center justify-center gap-1 py-1.5 px-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200/80 hover:bg-emerald-100 rounded-md transition-colors cursor-pointer"
                    >
                      <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                      <span>Học sinh</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(item.id, 'teacher')}
                      className="inline-flex items-center justify-center gap-1 py-1.5 px-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200/80 hover:bg-amber-100 rounded-md transition-colors cursor-pointer"
                    >
                      <BookMarked className="w-3.5 h-3.5 shrink-0" />
                      <span>Giáo viên</span>
                    </button>
                  </div>

                  {isConfirmingDelete ? (
                    <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                      <span className="text-red-700 font-medium">Xóa giáo án này?</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteLesson(item.id);
                            setConfirmDeleteId(null);
                            setStatusNotice({ type: 'ok', text: 'Đã xóa giáo án khỏi kho lưu trữ.' });
                          }}
                          className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer"
                        >
                          Xóa
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 rounded bg-white border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end gap-3 pt-0.5 text-xs text-slate-500">
                      <button
                        type="button"
                        onClick={() => startRename(item)}
                        className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer"
                        aria-label={`Đổi tên ${item.lessonPlan.tenBaiHoc}`}
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Đổi tên</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDuplicateLesson(item.id);
                          setStatusNotice({ type: 'ok', text: 'Đã nhân bản giáo án trong kho lưu trữ.' });
                        }}
                        className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer"
                        aria-label={`Nhân bản ${item.lessonPlan.tenBaiHoc}`}
                      >
                        <Copy className="w-3 h-3" />
                        <span>Nhân bản</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="inline-flex items-center gap-1 hover:text-red-700 transition-colors cursor-pointer"
                        aria-label={`Xóa ${item.lessonPlan.tenBaiHoc}`}
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
