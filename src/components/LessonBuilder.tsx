import React, { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  Pencil,
  Printer,
  X,
} from 'lucide-react';
import { LessonActivity5512, LessonPlan5512 } from '../types/lesson';
import { generateLessonMarkdown, generateWordDocHtml } from '../utils/exportDoc';

interface LessonBuilderProps {
  plan: LessonPlan5512;
  sourceTitle: string;
  isSaved?: boolean;
  onSaveToLibrary?: () => void;
  onUpdatePlan?: (updatedPlan: LessonPlan5512) => void;
}

const ACTIVITY_ACCENTS = [
  { border: 'border-l-amber-500', bg: 'bg-amber-50/70 hover:bg-amber-50', time: 'text-amber-800' },
  { border: 'border-l-indigo-600', bg: 'bg-indigo-50/70 hover:bg-indigo-50', time: 'text-indigo-800' },
  { border: 'border-l-emerald-600', bg: 'bg-emerald-50/70 hover:bg-emerald-50', time: 'text-emerald-800' },
  { border: 'border-l-sky-600', bg: 'bg-sky-50/70 hover:bg-sky-50', time: 'text-sky-800' },
];

function triggerFileDownload(content: string, filename: string, mimeType: string) {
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

function slugifyFilename(name: string): string {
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

function cloneLessonPlan(plan: LessonPlan5512): LessonPlan5512 {
  return {
    ...plan,
    mucTieu: {
      kienThuc: [...plan.mucTieu.kienThuc],
      nangLuc: {
        nangLucChung: [...plan.mucTieu.nangLuc.nangLucChung],
        nangLucDacThu: [...plan.mucTieu.nangLuc.nangLucDacThu],
      },
      phamChat: [...plan.mucTieu.phamChat],
    },
    thietBiDayHoc: {
      giaoVien: [...plan.thietBiDayHoc.giaoVien],
      hocSinh: [...plan.thietBiDayHoc.hocSinh],
    },
    tienTrinhDayHoc: plan.tienTrinhDayHoc.map((act) => ({
      ...act,
      mucTieu: [...act.mucTieu],
      toChucThucHien: { ...act.toChucThucHien },
    })),
  };
}

function cleanLines(lines: string[], fallback: string[]): string[] {
  const cleaned = lines.map((line) => line.trim()).filter(Boolean);
  return cleaned.length > 0 ? cleaned : fallback;
}

export const LessonBuilder: React.FC<LessonBuilderProps> = ({
  plan,
  sourceTitle,
  isSaved = false,
  onSaveToLibrary,
  onUpdatePlan,
}) => {
  const [collapsedActivities, setCollapsedActivities] = useState<Record<string, boolean>>({});
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draftPlan, setDraftPlan] = useState<LessonPlan5512>(() => cloneLessonPlan(plan));

  useEffect(() => {
    setDraftPlan(cloneLessonPlan(plan));
    setIsEditing(false);
  }, [plan]);

  const activePlan = isEditing ? draftPlan : plan;

  const toggleActivity = (id: string) => {
    setCollapsedActivities((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleEditMode = () => {
    if (isEditing) {
      setDraftPlan(cloneLessonPlan(plan));
      setIsEditing(false);
      return;
    }
    setDraftPlan(cloneLessonPlan(plan));
    setCollapsedActivities({});
    setExportNotice(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraftPlan(cloneLessonPlan(plan));
    setIsEditing(false);
  };

  const handleSaveChanges = () => {
    const normalized: LessonPlan5512 = {
      ...draftPlan,
      tenBaiHoc: draftPlan.tenBaiHoc.trim() || plan.tenBaiHoc,
      monHoc: draftPlan.monHoc.trim() || plan.monHoc,
      lop: draftPlan.lop.trim() || plan.lop,
      boSach: draftPlan.boSach.trim() || plan.boSach,
      thoiLuongPhut: Math.max(
        1,
        Math.min(300, Math.round(Number(draftPlan.thoiLuongPhut) || plan.thoiLuongPhut))
      ),
      mucTieu: {
        kienThuc: cleanLines(draftPlan.mucTieu.kienThuc, plan.mucTieu.kienThuc),
        nangLuc: {
          nangLucChung: cleanLines(
            draftPlan.mucTieu.nangLuc.nangLucChung,
            plan.mucTieu.nangLuc.nangLucChung
          ),
          nangLucDacThu: cleanLines(
            draftPlan.mucTieu.nangLuc.nangLucDacThu,
            plan.mucTieu.nangLuc.nangLucDacThu
          ),
        },
        phamChat: cleanLines(draftPlan.mucTieu.phamChat, plan.mucTieu.phamChat),
      },
      thietBiDayHoc: {
        giaoVien: cleanLines(draftPlan.thietBiDayHoc.giaoVien, plan.thietBiDayHoc.giaoVien),
        hocSinh: cleanLines(draftPlan.thietBiDayHoc.hocSinh, plan.thietBiDayHoc.hocSinh),
      },
      tienTrinhDayHoc: draftPlan.tienTrinhDayHoc.map((act, idx) => {
        const orig = plan.tienTrinhDayHoc[idx];
        return {
          ...act,
          title: act.title.trim() || orig?.title || `Hoạt động ${idx + 1}`,
          durationMinutes: Math.max(
            1,
            Math.min(180, Math.round(Number(act.durationMinutes) || orig?.durationMinutes || 10))
          ),
          mucTieu: cleanLines(act.mucTieu, orig?.mucTieu ?? []),
          noiDung: act.noiDung.trim() || orig?.noiDung || '',
          sanPham: act.sanPham.trim() || orig?.sanPham || '',
          toChucThucHien: {
            chuyenGiaoNhiemVu:
              act.toChucThucHien.chuyenGiaoNhiemVu.trim() ||
              orig?.toChucThucHien.chuyenGiaoNhiemVu ||
              '',
            thucHienNhiemVu:
              act.toChucThucHien.thucHienNhiemVu.trim() || orig?.toChucThucHien.thucHienNhiemVu || '',
            baoCaoThaoLuan:
              act.toChucThucHien.baoCaoThaoLuan.trim() || orig?.toChucThucHien.baoCaoThaoLuan || '',
            ketLuanNhanDinh:
              act.toChucThucHien.ketLuanNhanDinh.trim() || orig?.toChucThucHien.ketLuanNhanDinh || '',
          },
        };
      }),
    };

    onUpdatePlan?.(normalized);
    setDraftPlan(normalized);
    setIsEditing(false);
    setExportNotice('Đã lưu thay đổi giáo án và đồng bộ vào kho lưu trữ.');
  };

  const updateActivityField = (
    idx: number,
    updater: (act: LessonActivity5512) => LessonActivity5512
  ) => {
    setDraftPlan((prev) => ({
      ...prev,
      tienTrinhDayHoc: prev.tienTrinhDayHoc.map((item, i) => (i === idx ? updater(item) : item)),
    }));
  };

  const handleExportWord = () => {
    const html = generateWordDocHtml(plan);
    const fname = `${slugifyFilename(plan.tenBaiHoc)}-cv5512.doc`;
    triggerFileDownload(html, fname, 'application/msword;charset=utf-8');
    setExportNotice(`Đã tải xuống tệp Word UTF-8 (${fname}).`);
  };

  const handleExportMarkdown = () => {
    const md = generateLessonMarkdown(plan);
    const fname = `${slugifyFilename(plan.tenBaiHoc)}-cv5512.md`;
    triggerFileDownload(md, fname, 'text/markdown;charset=utf-8');
    setExportNotice(`Đã tải xuống tệp Markdown (${fname}).`);
  };

  const handlePrintPdf = () => {
    setCollapsedActivities({});
    setTimeout(() => {
      window.print();
    }, 80);
  };

  return (
    <div className="space-y-6">
      {/* Export & Quick-Edit Toolbar */}
      <div className="no-print bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="h-1 bg-indigo-600" aria-hidden="true" />
        <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-700">
              <span>Giáo án</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500 font-medium">Phụ lục IV – Công văn 5512</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-600 font-medium tabular-nums">
                {activePlan.thoiLuongPhut} phút
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {activePlan.tenBaiHoc}
            </h2>
            <p className="text-xs text-slate-500 truncate max-w-xl">
              Nguồn học liệu: {sourceTitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              aria-pressed={isEditing}
              onClick={handleToggleEditMode}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isEditing
                  ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Pencil className="w-4 h-4" />
              <span>Chỉnh sửa nhanh</span>
            </button>

            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Hủy</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveChanges}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Lưu thay đổi</span>
                </button>
              </>
            ) : (
              <>
                {onSaveToLibrary && (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveToLibrary();
                      setExportNotice('Đã lưu giáo án vào mục Lưu trữ.');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSaved
                        ? 'bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100'
                        : 'bg-white border-teal-600 text-teal-700 hover:bg-teal-50'
                    }`}
                  >
                    {isSaved ? (
                      <BookmarkCheck className="w-4 h-4" />
                    ) : (
                      <BookmarkPlus className="w-4 h-4" />
                    )}
                    <span>{isSaved ? 'Đã lưu' : 'Lưu vào kho'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleExportWord}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Xuất Word</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportMarkdown}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Markdown</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>In PDF</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {isEditing && (
        <div
          role="status"
          className="no-print px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs font-medium text-amber-900 flex flex-wrap items-center justify-between gap-2"
        >
          <span>
            Đang ở chế độ Sửa nhanh — mỗi dòng trong ô danh sách tương ứng với một gạch đầu dòng. Nhấn <strong>Lưu thay đổi</strong> khi hoàn tất.
          </span>
        </div>
      )}

      {exportNotice && !isEditing && (
        <div
          role="status"
          className="no-print px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-medium text-emerald-800 flex items-center justify-between"
        >
          <span>{exportNotice}</span>
          <button
            type="button"
            onClick={() => setExportNotice(null)}
            className="text-emerald-700 hover:text-emerald-900 underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* A4 Document Sheet */}
      <article className="print-a4-container bg-white border border-slate-200 rounded-xl p-6 sm:p-10 max-w-5xl mx-auto space-y-8">
        <header className="text-center pb-6 border-b border-slate-200 space-y-3">
          <p className="text-xs font-semibold tracking-wide text-slate-500">
            KẾ HOẠCH BÀI DẠY (PHỤ LỤC IV — CÔNG VĂN 5512/BGDĐT-GDTrH)
          </p>

          {isEditing ? (
            <div className="space-y-4 text-left max-w-3xl mx-auto pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-9">
                  <label
                    htmlFor="edit-lesson-title"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Tên bài học
                  </label>
                  <input
                    id="edit-lesson-title"
                    type="text"
                    value={draftPlan.tenBaiHoc}
                    onChange={(e) =>
                      setDraftPlan((prev) => ({ ...prev, tenBaiHoc: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label
                    htmlFor="edit-lesson-duration"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Thời lượng (phút)
                  </label>
                  <input
                    id="edit-lesson-duration"
                    type="number"
                    min={1}
                    max={300}
                    value={draftPlan.thoiLuongPhut}
                    onChange={(e) =>
                      setDraftPlan((prev) => ({
                        ...prev,
                        thoiLuongPhut: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="edit-lesson-subject"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Môn học
                  </label>
                  <input
                    id="edit-lesson-subject"
                    type="text"
                    value={draftPlan.monHoc}
                    onChange={(e) => setDraftPlan((prev) => ({ ...prev, monHoc: e.target.value }))}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-lesson-grade"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Lớp
                  </label>
                  <input
                    id="edit-lesson-grade"
                    type="text"
                    value={draftPlan.lop}
                    onChange={(e) => setDraftPlan((prev) => ({ ...prev, lop: e.target.value }))}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-lesson-series"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Bộ sách
                  </label>
                  <input
                    id="edit-lesson-series"
                    type="text"
                    value={draftPlan.boSach}
                    onChange={(e) => setDraftPlan((prev) => ({ ...prev, boSach: e.target.value }))}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                  />
                </div>
              </div>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
                {plan.tenBaiHoc}
              </h1>
              <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-slate-600 pt-1">
                <span>
                  Môn học: <strong className="text-slate-900">{plan.monHoc}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Lớp: <strong className="text-slate-900">{plan.lop}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Bộ sách: <strong className="text-slate-900">{plan.boSach}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Thời lượng: <strong className="text-slate-900">{plan.thoiLuongPhut} phút</strong>
                </span>
              </div>
            </>
          )}
        </header>

        {/* I. MỤC TIÊU */}
        <section className="space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">
            I. MỤC TIÊU
          </h2>

          <div className="space-y-2">
            <label htmlFor="edit-goal-knowledge" className="block text-sm font-bold text-slate-900">
              1. Về kiến thức
            </label>
            {isEditing ? (
              <textarea
                id="edit-goal-knowledge"
                rows={4}
                value={draftPlan.mucTieu.kienThuc.join('\n')}
                onChange={(e) =>
                  setDraftPlan((prev) => ({
                    ...prev,
                    mucTieu: {
                      ...prev.mucTieu,
                      kienThuc: e.target.value.split('\n'),
                    },
                  }))
                }
                className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
              />
            ) : (
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                {plan.mucTieu.kienThuc.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">2. Về năng lực</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
              <div className="space-y-1.5">
                <label
                  htmlFor="edit-goal-general-cap"
                  className="block text-xs font-semibold text-slate-600"
                >
                  Năng lực chung
                </label>
                {isEditing ? (
                  <textarea
                    id="edit-goal-general-cap"
                    rows={4}
                    value={draftPlan.mucTieu.nangLuc.nangLucChung.join('\n')}
                    onChange={(e) =>
                      setDraftPlan((prev) => ({
                        ...prev,
                        mucTieu: {
                          ...prev.mucTieu,
                          nangLuc: {
                            ...prev.mucTieu.nangLuc,
                            nangLucChung: e.target.value.split('\n'),
                          },
                        },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
                  />
                ) : (
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                    {plan.mucTieu.nangLuc.nangLucChung.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="edit-goal-specific-cap"
                  className="block text-xs font-semibold text-slate-600"
                >
                  Năng lực đặc thù
                </label>
                {isEditing ? (
                  <textarea
                    id="edit-goal-specific-cap"
                    rows={4}
                    value={draftPlan.mucTieu.nangLuc.nangLucDacThu.join('\n')}
                    onChange={(e) =>
                      setDraftPlan((prev) => ({
                        ...prev,
                        mucTieu: {
                          ...prev.mucTieu,
                          nangLuc: {
                            ...prev.mucTieu.nangLuc,
                            nangLucDacThu: e.target.value.split('\n'),
                          },
                        },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
                  />
                ) : (
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                    {plan.mucTieu.nangLuc.nangLucDacThu.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="edit-goal-qualities" className="block text-sm font-bold text-slate-900">
              3. Về phẩm chất
            </label>
            {isEditing ? (
              <textarea
                id="edit-goal-qualities"
                rows={3}
                value={draftPlan.mucTieu.phamChat.join('\n')}
                onChange={(e) =>
                  setDraftPlan((prev) => ({
                    ...prev,
                    mucTieu: {
                      ...prev.mucTieu,
                      phamChat: e.target.value.split('\n'),
                    },
                  }))
                }
                className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
              />
            ) : (
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                {plan.mucTieu.phamChat.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU */}
        <section className="space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">
            II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label
                htmlFor="edit-equip-teacher"
                className="block text-sm font-bold text-slate-900"
              >
                1. Chuẩn bị của giáo viên
              </label>
              {isEditing ? (
                <textarea
                  id="edit-equip-teacher"
                  rows={4}
                  value={draftPlan.thietBiDayHoc.giaoVien.join('\n')}
                  onChange={(e) =>
                    setDraftPlan((prev) => ({
                      ...prev,
                      thietBiDayHoc: {
                        ...prev.thietBiDayHoc,
                        giaoVien: e.target.value.split('\n'),
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
                />
              ) : (
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  {plan.thietBiDayHoc.giaoVien.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="space-y-2">
              <label
                htmlFor="edit-equip-student"
                className="block text-sm font-bold text-slate-900"
              >
                2. Chuẩn bị của học sinh
              </label>
              {isEditing ? (
                <textarea
                  id="edit-equip-student"
                  rows={4}
                  value={draftPlan.thietBiDayHoc.hocSinh.join('\n')}
                  onChange={(e) =>
                    setDraftPlan((prev) => ({
                      ...prev,
                      thietBiDayHoc: {
                        ...prev.thietBiDayHoc,
                        hocSinh: e.target.value.split('\n'),
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
                />
              ) : (
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  {plan.thietBiDayHoc.hocSinh.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* III. TIẾN TRÌNH DẠY HỌC (4 HOẠT ĐỘNG) */}
        <section className="space-y-5">
          <h2 className="font-display text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">
            III. TIẾN TRÌNH DẠY HỌC
          </h2>

          <div className="space-y-5">
            {activePlan.tienTrinhDayHoc.map((act, index) => {
              const isCollapsed = !isEditing && Boolean(collapsedActivities[act.id]);
              const accent = ACTIVITY_ACCENTS[index % ACTIVITY_ACCENTS.length];
              return (
                <div
                  key={act.id || index}
                  className={`border border-slate-200 border-l-4 ${accent.border} rounded-xl overflow-hidden`}
                >
                  {isEditing ? (
                    <div className={`px-5 py-3.5 ${accent.bg} border-b border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end`}>
                      <div className="sm:col-span-9">
                        <label
                          htmlFor={`edit-act-title-${index}`}
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Tiêu đề Hoạt động {index + 1}
                        </label>
                        <input
                          id={`edit-act-title-${index}`}
                          type="text"
                          value={act.title}
                          onChange={(e) =>
                            updateActivityField(index, (prev) => ({
                              ...prev,
                              title: e.target.value,
                            }))
                          }
                          className="w-full px-3 py-1.5 text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label
                          htmlFor={`edit-act-duration-${index}`}
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Thời lượng (phút)
                        </label>
                        <input
                          id={`edit-act-duration-${index}`}
                          type="number"
                          min={1}
                          max={180}
                          value={act.durationMinutes}
                          onChange={(e) =>
                            updateActivityField(index, (prev) => ({
                              ...prev,
                              durationMinutes: Number(e.target.value) || 0,
                            }))
                          }
                          className="w-full px-3 py-1.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 tabular-nums"
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleActivity(act.id)}
                      aria-expanded={!isCollapsed}
                      className={`w-full px-5 py-3.5 ${accent.bg} border-b border-slate-200 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="no-print text-slate-500">
                          {isCollapsed ? (
                            <ChevronRight className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </span>
                        <h3 className="font-display text-base font-bold text-slate-900 truncate">
                          Hoạt động {index + 1}: {act.title}
                        </h3>
                      </div>
                      <span
                        className={`text-xs font-bold ${accent.time} tabular-nums whitespace-nowrap shrink-0`}
                      >
                        {act.durationMinutes} phút
                      </span>
                    </button>
                  )}

                  {!isCollapsed && (
                    <div className="p-5 space-y-4 bg-white">
                      <div>
                        <label
                          htmlFor={`edit-act-goal-${index}`}
                          className="block text-xs font-bold text-slate-900 mb-1"
                        >
                          a) Mục tiêu
                        </label>
                        {isEditing ? (
                          <textarea
                            id={`edit-act-goal-${index}`}
                            rows={2}
                            value={act.mucTieu.join('\n')}
                            onChange={(e) =>
                              updateActivityField(index, (prev) => ({
                                ...prev,
                                mucTieu: e.target.value.split('\n'),
                              }))
                            }
                            className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
                          />
                        ) : (
                          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                            {act.mucTieu.map((m, idx) => (
                              <li key={idx}>{m}</li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-act-content-${index}`}
                          className="block text-xs font-bold text-slate-900 mb-1"
                        >
                          b) Nội dung
                        </label>
                        {isEditing ? (
                          <textarea
                            id={`edit-act-content-${index}`}
                            rows={3}
                            value={act.noiDung}
                            onChange={(e) =>
                              updateActivityField(index, (prev) => ({
                                ...prev,
                                noiDung: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
                          />
                        ) : (
                          <p className="text-sm text-slate-700 leading-relaxed">{act.noiDung}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-act-product-${index}`}
                          className="block text-xs font-bold text-slate-900 mb-1"
                        >
                          c) Sản phẩm
                        </label>
                        {isEditing ? (
                          <textarea
                            id={`edit-act-product-${index}`}
                            rows={2}
                            value={act.sanPham}
                            onChange={(e) =>
                              updateActivityField(index, (prev) => ({
                                ...prev,
                                sanPham: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
                          />
                        ) : (
                          <p className="text-sm text-slate-700 leading-relaxed">{act.sanPham}</p>
                        )}
                      </div>

                      <div>
                        <p className="text-xs font-bold text-slate-900 mb-2">
                          d) Tổ chức thực hiện
                        </p>
                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[540px] border border-slate-200 text-sm">
                            <thead>
                              <tr className="bg-slate-50 text-left">
                                <th className="p-3 border-b border-r border-slate-200 font-semibold text-slate-900 w-48">
                                  Bước thực hiện
                                </th>
                                <th className="p-3 border-b border-slate-200 font-semibold text-slate-900">
                                  Hoạt động của Giáo viên và Học sinh
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                              <tr>
                                <td className="p-3 border-r border-slate-200 font-medium text-slate-800 align-top">
                                  1. Chuyển giao nhiệm vụ
                                </td>
                                <td className="p-3 text-slate-700 leading-relaxed">
                                  {isEditing ? (
                                    <textarea
                                      aria-label={`Hoạt động ${index + 1} - Chuyển giao nhiệm vụ`}
                                      rows={3}
                                      value={act.toChucThucHien.chuyenGiaoNhiemVu}
                                      onChange={(e) =>
                                        updateActivityField(index, (prev) => ({
                                          ...prev,
                                          toChucThucHien: {
                                            ...prev.toChucThucHien,
                                            chuyenGiaoNhiemVu: e.target.value,
                                          },
                                        }))
                                      }
                                      className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
                                    />
                                  ) : (
                                    act.toChucThucHien.chuyenGiaoNhiemVu
                                  )}
                                </td>
                              </tr>
                              <tr>
                                <td className="p-3 border-r border-slate-200 font-medium text-slate-800 align-top">
                                  2. Thực hiện nhiệm vụ
                                </td>
                                <td className="p-3 text-slate-700 leading-relaxed">
                                  {isEditing ? (
                                    <textarea
                                      aria-label={`Hoạt động ${index + 1} - Thực hiện nhiệm vụ`}
                                      rows={3}
                                      value={act.toChucThucHien.thucHienNhiemVu}
                                      onChange={(e) =>
                                        updateActivityField(index, (prev) => ({
                                          ...prev,
                                          toChucThucHien: {
                                            ...prev.toChucThucHien,
                                            thucHienNhiemVu: e.target.value,
                                          },
                                        }))
                                      }
                                      className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
                                    />
                                  ) : (
                                    act.toChucThucHien.thucHienNhiemVu
                                  )}
                                </td>
                              </tr>
                              <tr>
                                <td className="p-3 border-r border-slate-200 font-medium text-slate-800 align-top">
                                  3. Báo cáo, thảo luận
                                </td>
                                <td className="p-3 text-slate-700 leading-relaxed">
                                  {isEditing ? (
                                    <textarea
                                      aria-label={`Hoạt động ${index + 1} - Báo cáo, thảo luận`}
                                      rows={3}
                                      value={act.toChucThucHien.baoCaoThaoLuan}
                                      onChange={(e) =>
                                        updateActivityField(index, (prev) => ({
                                          ...prev,
                                          toChucThucHien: {
                                            ...prev.toChucThucHien,
                                            baoCaoThaoLuan: e.target.value,
                                          },
                                        }))
                                      }
                                      className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
                                    />
                                  ) : (
                                    act.toChucThucHien.baoCaoThaoLuan
                                  )}
                                </td>
                              </tr>
                              <tr>
                                <td className="p-3 border-r border-slate-200 font-medium text-slate-800 align-top">
                                  4. Kết luận, nhận định
                                </td>
                                <td className="p-3 text-slate-700 leading-relaxed">
                                  {isEditing ? (
                                    <textarea
                                      aria-label={`Hoạt động ${index + 1} - Kết luận, nhận định`}
                                      rows={3}
                                      value={act.toChucThucHien.ketLuanNhanDinh}
                                      onChange={(e) =>
                                        updateActivityField(index, (prev) => ({
                                          ...prev,
                                          toChucThucHien: {
                                            ...prev.toChucThucHien,
                                            ketLuanNhanDinh: e.target.value,
                                          },
                                        }))
                                      }
                                      className="w-full px-3 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed"
                                    />
                                  ) : (
                                    act.toChucThucHien.ketLuanNhanDinh
                                  )}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {isEditing && (
          <div className="no-print flex flex-wrap items-center justify-end gap-2.5 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Hủy</span>
            </button>
            <button
              type="button"
              onClick={handleSaveChanges}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Lưu thay đổi</span>
            </button>
          </div>
        )}
      </article>
    </div>
  );
};
