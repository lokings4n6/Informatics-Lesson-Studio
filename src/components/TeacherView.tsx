import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  ClipboardCheck,
  GraduationCap,
  LayoutList,
  Lightbulb,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { LessonPlan5512, TeacherModuleData } from '../types/lesson';

interface TeacherViewProps {
  lessonPlan: LessonPlan5512;
  teacher: TeacherModuleData;
}

type TeacherSectionKey = 'timeline' | 'sgv' | 'notes' | 'rubric';
type RubricLevelKey = 'excellent' | 'good' | 'pass' | 'needsWork';

const LEVEL_SCORES: Record<RubricLevelKey, number> = {
  excellent: 10,
  good: 8,
  pass: 6,
  needsWork: 4,
};

const LEVEL_META: {
  key: RubricLevelKey;
  label: string;
  range: string;
  headerCls: string;
  activeCardCls: string;
  badgeCls: string;
}[] = [
  {
    key: 'excellent',
    label: 'Tốt',
    range: '9–10đ',
    headerCls: 'text-emerald-900 bg-emerald-50/70',
    activeCardCls: 'bg-emerald-50 border-emerald-500 ring-1 ring-inset ring-emerald-500 text-emerald-950',
    badgeCls: 'bg-emerald-600 text-white',
  },
  {
    key: 'good',
    label: 'Khá',
    range: '7–8đ',
    headerCls: 'text-sky-900 bg-sky-50/70',
    activeCardCls: 'bg-sky-50 border-sky-500 ring-1 ring-inset ring-sky-500 text-sky-950',
    badgeCls: 'bg-sky-600 text-white',
  },
  {
    key: 'pass',
    label: 'Đạt',
    range: '5–6đ',
    headerCls: 'text-amber-900 bg-amber-50/70',
    activeCardCls: 'bg-amber-50 border-amber-500 ring-1 ring-inset ring-amber-500 text-amber-950',
    badgeCls: 'bg-amber-500 text-white',
  },
  {
    key: 'needsWork',
    label: 'Cần cố gắng',
    range: '<5đ',
    headerCls: 'text-red-900 bg-red-50/70',
    activeCardCls: 'bg-red-50 border-red-500 ring-1 ring-inset ring-red-500 text-red-950',
    badgeCls: 'bg-red-600 text-white',
  },
];

const TIMELINE_ACCENTS = [
  { bar: 'bg-amber-500 text-white', dot: 'bg-amber-500', border: 'border-l-amber-500', time: 'text-amber-800 bg-amber-50 border-amber-200' },
  { bar: 'bg-indigo-600 text-white', dot: 'bg-indigo-600', border: 'border-l-indigo-600', time: 'text-indigo-800 bg-indigo-50 border-indigo-200' },
  { bar: 'bg-emerald-600 text-white', dot: 'bg-emerald-600', border: 'border-l-emerald-600', time: 'text-emerald-800 bg-emerald-50 border-emerald-200' },
  { bar: 'bg-sky-600 text-white', dot: 'bg-sky-600', border: 'border-l-sky-600', time: 'text-sky-800 bg-sky-50 border-sky-200' },
];

export const TeacherView: React.FC<TeacherViewProps> = ({ lessonPlan, teacher }) => {
  const [activeSection, setActiveSection] = useState<TeacherSectionKey>('timeline');
  const [showAllSections, setShowAllSections] = useState(false);
  const [expandedSolutions, setExpandedSolutions] = useState<Record<number, boolean>>({ 0: true });
  const [selectedRubricLevels, setSelectedRubricLevels] = useState<
    Record<number, RubricLevelKey>
  >({});

  const totalMinutes = useMemo(
    () => teacher.timeAllocation.reduce((acc, slot) => acc + slot.minutes, 0),
    [teacher.timeAllocation]
  );

  const rubricSummary = useMemo(() => {
    const entries = Object.entries(selectedRubricLevels);
    if (entries.length === 0) return null;
    let weightedSum = 0;
    let totalWeight = 0;
    teacher.rubric.forEach((row, idx) => {
      const level = selectedRubricLevels[idx];
      if (level) {
        weightedSum += LEVEL_SCORES[level] * row.weightPercent;
        totalWeight += row.weightPercent;
      }
    });
    if (totalWeight === 0) return null;
    return {
      scoreOutOf10: (weightedSum / totalWeight).toFixed(1),
      evaluatedCount: entries.length,
      totalCriteria: teacher.rubric.length,
    };
  }, [selectedRubricLevels, teacher.rubric]);

  const allSolutionsExpanded =
    teacher.sgvSolutions.length > 0 &&
    teacher.sgvSolutions.every((_, idx) => Boolean(expandedSolutions[idx]));

  const toggleAllSolutions = () => {
    if (allSolutionsExpanded) {
      setExpandedSolutions({});
      return;
    }
    const next: Record<number, boolean> = {};
    teacher.sgvSolutions.forEach((_, idx) => {
      next[idx] = true;
    });
    setExpandedSolutions(next);
  };

  const toggleSolution = (idx: number) => {
    setExpandedSolutions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleRubricCell = (rowIdx: number, key: RubricLevelKey) => {
    setSelectedRubricLevels((prev) => {
      if (prev[rowIdx] === key) {
        const next = { ...prev };
        delete next[rowIdx];
        return next;
      }
      return { ...prev, [rowIdx]: key };
    });
  };

  const tabs: {
    key: TeacherSectionKey;
    label: string;
    count: string;
    icon: React.FC<{ className?: string }>;
    activeCls: string;
    idleIconCls: string;
  }[] = [
    {
      key: 'timeline',
      label: `Phân bổ thời gian`,
      count: `${totalMinutes}'`,
      icon: Clock,
      activeCls: 'bg-amber-50 border-amber-400 text-amber-950 shadow-xs',
      idleIconCls: 'text-amber-600',
    },
    {
      key: 'sgv',
      label: 'Lời giải SGV',
      count: `${teacher.sgvSolutions.length}`,
      icon: BookMarked,
      activeCls: 'bg-indigo-50 border-indigo-400 text-indigo-950 shadow-xs',
      idleIconCls: 'text-indigo-600',
    },
    {
      key: 'notes',
      label: 'Lưu ý sư phạm',
      count: `${teacher.pedagogicalNotes.length}`,
      icon: GraduationCap,
      activeCls: 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-xs',
      idleIconCls: 'text-emerald-600',
    },
    {
      key: 'rubric',
      label: 'Bảng Rubric',
      count: `${teacher.rubric.length}`,
      icon: ClipboardCheck,
      activeCls: 'bg-sky-50 border-sky-400 text-sky-950 shadow-xs',
      idleIconCls: 'text-sky-600',
    },
  ];

  const isVisible = (section: TeacherSectionKey) =>
    showAllSections || activeSection === section;

  return (
    <div className="space-y-6">
      {/* Compact Header Summary */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="h-1 bg-amber-500" aria-hidden="true" />
        <div className="p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-800">
              <span>Công cụ Giáo viên</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-600 font-medium">{lessonPlan.monHoc} ({lessonPlan.lop})</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500 font-medium tabular-nums">{totalMinutes} phút</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
              {lessonPlan.tenBaiHoc}
            </h2>
            <p className="text-sm text-slate-500">
              Chọn từng mục bên dưới để xem gọn gàng lời giải, tiến độ tiết dạy, lưu ý sư phạm và chấm điểm rubric.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAllSections((prev) => !prev)}
              aria-pressed={showAllSections}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                showAllSections
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <LayoutList className="w-4 h-4 shrink-0" />
              <span>{showAllSections ? 'Thu gọn theo mục' : 'Xem tất cả'}</span>
            </button>
          </div>
        </div>

        {/* Section Switcher Bar */}
        <div
          role="tablist"
          aria-label="Chọn mục công cụ giáo viên"
          className="px-5 sm:px-7 py-3.5 bg-slate-50/80 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-2.5"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = !showAllSections && activeSection === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setShowAllSections(false);
                  setActiveSection(tab.key);
                }}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                  selected
                    ? tab.activeCls
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${selected ? '' : tab.idleIconCls}`} />
                  <span className="text-xs sm:text-sm font-semibold truncate">{tab.label}</span>
                </span>
                <span
                  className={`text-xs font-bold tabular-nums shrink-0 ${
                    selected ? 'opacity-80' : 'text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1. Phân bổ thời gian */}
      {isVisible('timeline') && (
        <section
          aria-labelledby="teacher-timeline-heading"
          className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-amber-50 text-amber-700 border border-amber-100">
                <Clock className="w-4 h-4" />
              </span>
              <div>
                <h3
                  id="teacher-timeline-heading"
                  className="font-display text-base sm:text-lg font-bold text-slate-900"
                >
                  Phân bổ thời gian tiết học
                </h3>
                <p className="text-xs text-slate-500">
                  Tổng thời lượng {totalMinutes} phút · Tách riêng việc của Giáo viên và Học sinh
                </p>
              </div>
            </div>
          </div>

          {/* Visual Proportional Bar + Legend */}
          <div className="space-y-3">
            <div
              aria-label={`Biểu đồ phân bổ thời gian ${totalMinutes} phút`}
              className="flex w-full h-9 rounded-lg overflow-hidden border border-slate-200"
            >
              {teacher.timeAllocation.map((slot, idx) => {
                const pct = totalMinutes > 0 ? (slot.minutes / totalMinutes) * 100 : 25;
                const accent = TIMELINE_ACCENTS[idx % TIMELINE_ACCENTS.length];
                return (
                  <div
                    key={idx}
                    style={{ width: `${pct}%` }}
                    title={`${slot.phase}: ${slot.minutes} phút`}
                    className={`${accent.bar} flex items-center justify-center px-1.5 text-xs font-bold tabular-nums truncate border-r border-white/25 last:border-r-0`}
                  >
                    {slot.minutes}&apos;
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
              {teacher.timeAllocation.map((slot, idx) => {
                const accent = TIMELINE_ACCENTS[idx % TIMELINE_ACCENTS.length];
                return (
                  <span key={idx} className="inline-flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${accent.dot}`} />
                    <span className="font-medium text-slate-700">{slot.phase}</span>
                    <span className="text-slate-400 tabular-nums">({slot.minutes}&apos;)</span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Clean Stacked Timeline Cards */}
          <div className="grid grid-cols-1 gap-3.5">
            {teacher.timeAllocation.map((slot, idx) => {
              const accent = TIMELINE_ACCENTS[idx % TIMELINE_ACCENTS.length];
              return (
                <article
                  key={idx}
                  className={`border border-slate-200 border-l-4 ${accent.border} rounded-xl bg-white overflow-hidden`}
                >
                  <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between gap-3">
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      {slot.phase}
                    </h4>
                    <span
                      className={`px-2.5 py-0.5 text-xs font-bold tabular-nums rounded-md border shrink-0 ${accent.time}`}
                    >
                      {slot.minutes} phút
                    </span>
                  </div>
                  <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Giáo viên
                      </p>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {slot.teacherAction}
                      </p>
                    </div>
                    <div className="space-y-1 md:border-l md:border-slate-100 md:pl-6">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Học sinh
                      </p>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {slot.studentAction}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Lời giải chi tiết (SGV) */}
      {isVisible('sgv') && (
        <section
          aria-labelledby="teacher-sgv-heading"
          className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
                <BookMarked className="w-4 h-4" />
              </span>
              <div>
                <h3
                  id="teacher-sgv-heading"
                  className="font-display text-base sm:text-lg font-bold text-slate-900"
                >
                  Lời giải chi tiết (Sách giáo viên)
                </h3>
                <p className="text-xs text-slate-500">
                  Nhấp vào từng mục để mở hoặc thu gọn lời giải cho gọn mắt
                </p>
              </div>
            </div>

            {teacher.sgvSolutions.length > 1 && (
              <button
                type="button"
                onClick={toggleAllSolutions}
                className="self-start sm:self-auto px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
              >
                {allSolutionsExpanded ? 'Thu gọn tất cả' : 'Mở tất cả'}
              </button>
            )}
          </div>

          <div className="space-y-3">
            {teacher.sgvSolutions.map((sol, idx) => {
              const isOpen = Boolean(expandedSolutions[idx]);
              return (
                <div
                  key={idx}
                  className={`border rounded-xl overflow-hidden transition-colors ${
                    isOpen ? 'border-indigo-200 bg-white' : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleSolution(idx)}
                    aria-expanded={isOpen}
                    className="w-full px-4 sm:px-5 py-3.5 flex items-start justify-between gap-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-xs font-semibold text-indigo-700">
                        {sol.activityTitle}
                      </p>
                      <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
                        {sol.prompt}
                      </h4>
                    </div>
                    <span className="mt-1 text-slate-400 shrink-0">
                      {isOpen ? (
                        <ChevronDown className="w-5 h-5" />
                      ) : (
                        <ChevronRight className="w-5 h-5" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                      <div className="pl-4 border-l-4 border-l-indigo-500 py-1 text-sm text-slate-800 whitespace-pre-line leading-relaxed max-w-4xl">
                        {sol.detailedSolution}
                      </div>

                      <div className="flex items-start gap-2.5 p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-lg text-xs sm:text-sm text-amber-950 leading-relaxed">
                        <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <p>
                          <strong className="font-semibold">Gợi ý chấm &amp; chốt ý: </strong>
                          {sol.gradingTip}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Lưu ý sư phạm */}
      {isVisible('notes') && (
        <section
          aria-labelledby="teacher-notes-heading"
          className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <span className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
              <GraduationCap className="w-4 h-4" />
            </span>
            <div>
              <h3
                id="teacher-notes-heading"
                className="font-display text-base sm:text-lg font-bold text-slate-900"
              >
                Lưu ý sư phạm &amp; Xử lý lỗi thường gặp
              </h3>
              <p className="text-xs text-slate-500">
                Các tình huống học sinh dễ nhầm lẫn và hướng gợi mở nhanh trên lớp
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teacher.pedagogicalNotes.map((note, idx) => (
              <article
                key={idx}
                className="border border-slate-200 rounded-xl p-5 bg-white flex flex-col gap-4"
              >
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                    {idx + 1}
                  </span>
                  <h4 className="font-display text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
                    {note.topic}
                  </h4>
                </div>

                <div className="space-y-3 flex-1">
                  <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-100 space-y-1">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Lỗi hay gặp</span>
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {note.commonMistake}
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-100 space-y-1">
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Gợi ý xử lý</span>
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {note.teacherGuidance}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 4. Bảng Rubric đánh giá */}
      {isVisible('rubric') && (
        <section
          aria-labelledby="teacher-rubric-heading"
          className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-sky-50 text-sky-700 border border-sky-100">
                <ClipboardCheck className="w-4 h-4" />
              </span>
              <div>
                <h3
                  id="teacher-rubric-heading"
                  className="font-display text-base sm:text-lg font-bold text-slate-900"
                >
                  Bảng Rubric đánh giá
                </h3>
                <p className="text-xs text-slate-500">
                  Nhấp vào một mức ở từng tiêu chí để tính nhanh điểm quy đổi theo trọng số
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {rubricSummary ? (
                <>
                  <div className="px-3.5 py-1.5 bg-sky-50 border border-sky-200 rounded-lg text-xs font-semibold text-sky-900 tabular-nums">
                    Điểm tạm tính ({rubricSummary.evaluatedCount}/{rubricSummary.totalCriteria}):{' '}
                    <span className="text-sm font-bold text-sky-700">
                      {rubricSummary.scoreOutOf10}/10
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedRubricLevels({})}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Đặt lại</span>
                  </button>
                </>
              ) : (
                <span className="text-xs text-slate-400">Chưa chấm tiêu chí nào</span>
              )}
            </div>
          </div>

          {/* Rubric Criterion Cards (scannable on both desktop & mobile without horizontal scroll) */}
          <div className="space-y-4">
            {teacher.rubric.map((row, rowIdx) => {
              const selectedLevel = selectedRubricLevels[rowIdx];
              const levelTexts: Record<RubricLevelKey, string> = {
                excellent: row.excellent,
                good: row.good,
                pass: row.pass,
                needsWork: row.needsWork,
              };

              return (
                <article
                  key={rowIdx}
                  className="border border-slate-200 rounded-xl overflow-hidden bg-white"
                >
                  <div className="px-4 sm:px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      {idxLabel(rowIdx)} {row.criterion}
                    </h4>
                    <span className="px-2.5 py-0.5 text-xs font-bold tabular-nums bg-white border border-slate-200 text-slate-700 rounded-md shrink-0">
                      Trọng số {row.weightPercent}%
                    </span>
                  </div>

                  <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {LEVEL_META.map((meta) => {
                      const isActive = selectedLevel === meta.key;
                      return (
                        <button
                          key={meta.key}
                          type="button"
                          onClick={() => toggleRubricCell(rowIdx, meta.key)}
                          aria-pressed={isActive}
                          className={`p-3 rounded-lg border text-left transition-all flex flex-col gap-2 cursor-pointer ${
                            isActive
                              ? meta.activeCardCls
                              : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800">
                              {meta.label}{' '}
                              <span className="font-medium text-slate-500 tabular-nums">
                                ({meta.range})
                              </span>
                            </span>
                            {isActive && (
                              <span
                                className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${meta.badgeCls}`}
                              >
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                          <p className="text-xs leading-relaxed text-slate-600">
                            {levelTexts[meta.key]}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

function idxLabel(idx: number): string {
  return `${idx + 1}.`;
}
