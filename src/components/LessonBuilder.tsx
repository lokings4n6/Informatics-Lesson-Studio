import React, { useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  Printer,
} from 'lucide-react';
import { LessonPlan5512 } from '../types/lesson';
import { generateLessonMarkdown, generateWordDocHtml } from '../utils/exportDoc';

interface LessonBuilderProps {
  plan: LessonPlan5512;
  sourceTitle: string;
  isSaved?: boolean;
  onSaveToLibrary?: () => void;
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

export const LessonBuilder: React.FC<LessonBuilderProps> = ({
  plan,
  sourceTitle,
  isSaved = false,
  onSaveToLibrary,
}) => {
  const [collapsedActivities, setCollapsedActivities] = useState<Record<string, boolean>>({});
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const toggleActivity = (id: string) => {
    setCollapsedActivities((prev) => ({ ...prev, [id]: !prev[id] }));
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
      {/* Export Toolbar */}
      <div className="no-print bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="h-1 bg-indigo-600" aria-hidden="true" />
        <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-700">
              <span>Giáo án</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500 font-medium">Phụ lục IV – Công văn 5512</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-600 font-medium tabular-nums">{plan.thoiLuongPhut} phút</span>
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {plan.tenBaiHoc}
            </h2>
            <p className="text-xs text-slate-500 truncate max-w-xl">
              Nguồn học liệu: {sourceTitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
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
          </div>
        </div>
      </div>

      {exportNotice && (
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
        <header className="text-center pb-6 border-b border-slate-200 space-y-2">
          <p className="text-xs font-semibold tracking-wide text-slate-500">
            KẾ HOẠCH BÀI DẠY (PHỤ LỤC IV — CÔNG VĂN 5512/BGDĐT-GDTrH)
          </p>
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
        </header>

        {/* I. MỤC TIÊU */}
        <section className="space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">
            I. MỤC TIÊU
          </h2>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">1. Về kiến thức</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
              {plan.mucTieu.kienThuc.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">2. Về năng lực</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-600">Năng lực chung</p>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  {plan.mucTieu.nangLuc.nangLucChung.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-600">Năng lực đặc thù</p>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                  {plan.mucTieu.nangLuc.nangLucDacThu.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900">3. Về phẩm chất</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
              {plan.mucTieu.phamChat.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU */}
        <section className="space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">
            II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900">1. Chuẩn bị của giáo viên</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                {plan.thietBiDayHoc.giaoVien.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900">2. Chuẩn bị của học sinh</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                {plan.thietBiDayHoc.hocSinh.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* III. TIẾN TRÌNH DẠY HỌC (4 HOẠT ĐỘNG) */}
        <section className="space-y-5">
          <h2 className="font-display text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">
            III. TIẾN TRÌNH DẠY HỌC
          </h2>

          <div className="space-y-5">
            {plan.tienTrinhDayHoc.map((act, index) => {
              const isCollapsed = Boolean(collapsedActivities[act.id]);
              const accent = ACTIVITY_ACCENTS[index % ACTIVITY_ACCENTS.length];
              return (
                <div
                  key={act.id || index}
                  className={`border border-slate-200 border-l-4 ${accent.border} rounded-xl overflow-hidden`}
                >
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
                    <span className={`text-xs font-bold ${accent.time} tabular-nums whitespace-nowrap shrink-0`}>
                      {act.durationMinutes} phút
                    </span>
                  </button>

                  {!isCollapsed && (
                    <div className="p-5 space-y-4 bg-white">
                      <div>
                        <p className="text-xs font-bold text-slate-900 mb-1">a) Mục tiêu</p>
                        <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                          {act.mucTieu.map((m, idx) => (
                            <li key={idx}>{m}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-xs font-bold text-slate-900 mb-1">b) Nội dung</p>
                        <p className="text-sm text-slate-700 leading-relaxed">{act.noiDung}</p>
                      </div>

                      <div>
                        <p className="text-xs font-bold text-slate-900 mb-1">c) Sản phẩm</p>
                        <p className="text-sm text-slate-700 leading-relaxed">{act.sanPham}</p>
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
                                  {act.toChucThucHien.chuyenGiaoNhiemVu}
                                </td>
                              </tr>
                              <tr>
                                <td className="p-3 border-r border-slate-200 font-medium text-slate-800 align-top">
                                  2. Thực hiện nhiệm vụ
                                </td>
                                <td className="p-3 text-slate-700 leading-relaxed">
                                  {act.toChucThucHien.thucHienNhiemVu}
                                </td>
                              </tr>
                              <tr>
                                <td className="p-3 border-r border-slate-200 font-medium text-slate-800 align-top">
                                  3. Báo cáo, thảo luận
                                </td>
                                <td className="p-3 text-slate-700 leading-relaxed">
                                  {act.toChucThucHien.baoCaoThaoLuan}
                                </td>
                              </tr>
                              <tr>
                                <td className="p-3 border-r border-slate-200 font-medium text-slate-800 align-top">
                                  4. Kết luận, nhận định
                                </td>
                                <td className="p-3 text-slate-700 leading-relaxed">
                                  {act.toChucThucHien.ketLuanNhanDinh}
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
      </article>
    </div>
  );
};
